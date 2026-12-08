import "../styles/py-pyvars.css";
import { useState } from "react";
import { DemoFrame, Readout } from "../components/DemoControls";
import { BookCardPic, LockerPic, NameTagPic, OpArt, ParcelPic, PlusPic, ScoreboardPic, type Tile, type VarType } from "./pyvarsArt";
import { Chips, PracticeDock, PredictHint, type Challenge, type PredictSpec } from "./genaiPractice";
import { CodeEditor, CodeView, PyConsole, TypeBadge, evalExpr, fmt, outputs, runProgram, stripComment, type Run } from "./pyEngine";
import { useCodeRun } from "./shared/CodeRunner";
import { StepPlayer, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";
import { VarBoxes } from "./shared/VarBoxes";

/* =============================================================================
 * Variables and Data Types. Every program here runs on the site's Python simulator (pyEngine),
 * so values, types and error messages follow real Python.
 * ========================================================================== */

const NO_INPUT: string[] = [];

const KEYWORDS = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "),
);

/** A console that shows only an error (for code Python refuses before it runs). */
const errorRun = (text: string, line = 1): Run => ({ lines: [{ kind: "err", text, line }], env: {}, waiting: false, errorLine: line, trace: [], conds: {}, done: false });
const EMPTY_RUN: Run = runProgram("");

/** The type of a single written value, or null when it is not a value. */
function literalType(literal: string): VarType | null {
  const { value } = evalExpr(literal);
  return value && (value.t === "str" || value.t === "int" || value.t === "float" || value.t === "bool") ? value.t : null;
}

const LITERAL = /^(-?\d+(?:\.\d*)?|-?\.\d+|"[^"]*"|'[^']*'|True|False)$/;

/** Why a written value has its type, in a few words. */
function whyType(type: VarType) {
  if (type === "str") return "it is inside quotes";
  if (type === "bool") return "it is True or False without quotes";
  if (type === "float") return "it has a decimal point";
  return "it is a whole number without quotes";
}

/** A friendly message for anything that is not one written value. */
function literalProblem(text: string): string | null {
  const t = text.trim();
  if (!t) return "Type one value, like 45, 45.0, \"45\" or True.";
  if (LITERAL.test(t)) return null;
  if (/^(true|false)$/i.test(t)) return `Booleans start with a capital letter: ${t[0].toUpperCase()}${t.slice(1).toLowerCase()}.`;
  if (/^["'][^"']*$/.test(t)) return "Close the quotes at the end.";
  if (/^[A-Za-z_]\w*$/.test(t)) return `Text needs quotes, like "${t}".`;
  return "Type just one value, like 45, 45.0, \"45\" or True.";
}

/* --------------------------------------------------------------- 1. Variables */

const VARS_START = "age = 18\nprint(age)";
const VARS_ADD = ['name = "Asha"', "height = 5.4", "passed = True", "age = 19", "print(age)"];

const VARS_PREDICT: PredictSpec = {
  question: "After age = 18, what does print(age) display?",
  options: ["age", "18", "Nothing"],
  answer: 1,
  explain: "age = 18 creates a variable named age that holds 18, so print(age) displays 18.",
};

export function VariablesDemo() {
  const [source, setSource] = useState(VARS_START);
  const [edited, setEdited] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const r = useCodeRun(source, NO_INPUT, "last");
  const names = Object.keys(r.full.env);
  const change = (value: string) => {
    setSource(value);
    setEdited(true);
  };
  // The picture shows the box the current line fills (or the newest box).
  const code = r.line ? stripComment(source.split("\n")[r.line - 1] ?? "").trim() : "";
  const target = code.match(/^([A-Za-z_]\w*)\s*=(?!=)/)?.[1] ?? r.vars[r.vars.length - 1]?.name ?? null;
  const held = r.vars.find((item) => item.name === target)?.value ?? null;

  return (
    <>
      <DemoFrame
        title="Variables are boxes in memory"
        caption="Each name = value line puts a value in a labelled box. Step through the program, then write your own lines."
        controls={
          <>
            <CodeEditor value={source} onChange={change} label="Your program" />
            <Chips label="Add a line" options={VARS_ADD.map((value) => ({ value, label: value }))} value={null} onChange={(value) => change(`${source.replace(/\n+$/, "")}\n${value}`)} />
            <div className="stepper-bar">
              <button type="button" className="button button-small" onClick={() => change(source.split("\n").slice(0, -1).join("\n"))} disabled={!source.trim()}>
                Remove last line
              </button>
              <button type="button" className="button button-small" onClick={() => change(VARS_START)} disabled={source === VARS_START}>
                Reset
              </button>
            </div>
            <Readout>{`${names.length} ${names.length === 1 ? "variable" : "variables"} in memory`}</Readout>
            <PredictHint spec={VARS_PREDICT} guess={guess} onGuess={setGuess} revealed={edited || r.steps.moved} />
          </>
        }
        footer={
          <div className="py-pair">
            <div data-proof="code">
              <CodeView label="main.py · running" lines={r.lines} />
            </div>
            <div data-proof="out">
              <PyConsole run={r.shown} />
            </div>
          </div>
        }
      >
        <div className="pv pv-stage">
          <LockerPic name={target} value={held} />
          <div className="pv-mem" data-proof="mem">
            <p className="pv-label">Memory</p>
            <VarBoxes items={r.vars} empty="No boxes yet: run a name = value line." />
          </div>
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyvars"
        conceptId="py-variables"
        revealed={edited || r.steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "In age = 18, which side holds the variable name?",
            options: ["The left side of =", "The right side of ="],
            answer: 0,
            explain: "The variable name goes on the left and the value on the right.",
            hint: "The box's tag in the picture says age. Where is age written in the code?",
            proof: '[data-proof="code"]',
          },
          {
            kind: "choice",
            prompt: "What is a variable?",
            options: ["A named container that stores a value in the computer's memory", "A message printed on the screen"],
            answer: 0,
            explain: "A variable stores a value in memory so that it can be used later in the program.",
            hint: "Look at the labelled boxes under Memory.",
            proof: '[data-proof="mem"]',
          },
          {
            kind: "choice",
            prompt: "age = 18 and then print(age). What is displayed?",
            options: ["18", "age"],
            answer: 0,
            explain: "print(age) displays the value stored in age.",
            hint: "print() shows what is inside the box, not the tag.",
            proof: '[data-proof="out"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------ 2. Naming rules */

type NameCheck = { ok: boolean; rule: string; error: string | null; checks: { label: string; ok: boolean }[]; badChar: string | null; keyword: boolean };

function checkName(name: string): NameCheck {
  const first = /^[A-Za-z_]/.test(name);
  const chars = /^[A-Za-z0-9_]*$/.test(name);
  const keyword = KEYWORDS.has(name);
  const badChar = name.match(/[^A-Za-z0-9_]/)?.[0] ?? null;
  const checks = [
    { label: "Starts with a letter or _", ok: first },
    { label: "Only letters, digits and _", ok: chars },
    { label: "Not a Python keyword", ok: !keyword },
  ];
  const base = { checks, badChar, keyword };
  if (!name) return { ok: false, rule: "Type a name.", error: null, ...base };
  if (/^\d/.test(name)) return { ok: false, rule: "It starts with a digit.", error: "SyntaxError: invalid decimal literal", ...base };
  if (!first || !chars) {
    return { ok: false, rule: badChar === " " ? "It has a space." : `It has a special character: ${badChar}`, error: "SyntaxError: invalid syntax", ...base };
  }
  if (keyword) {
    const error = name === "True" || name === "False" || name === "None" ? `SyntaxError: cannot assign to ${name}` : "SyntaxError: invalid syntax";
    return { ok: false, rule: `${name} is a Python keyword.`, error, ...base };
  }
  return { ok: true, rule: "Follows every rule.", error: null, ...base };
}

const NAME_EXAMPLES = ["total_marks", "2marks", "total marks", "if"];

const NAME_PREDICT: PredictSpec = {
  question: "Is 2marks a valid variable name?",
  options: ["Yes", "No: it starts with a digit"],
  answer: 1,
  explain: "A name cannot start with a digit. 2marks = 90 gives a SyntaxError.",
};

const charLabel = (c: string) => (c === " " ? "space" : c);

function nameCaption(name: string, check: NameCheck, at: number) {
  const c = name[0] ?? "";
  if (at === 0) {
    const ok = check.checks[0].ok;
    return `Step 1: the first character is “${charLabel(c)}” → ${ok ? "a letter or _, so this rule is fine" : /\d/.test(c) ? "a digit, which cannot come first" : "not a letter or _"}.`;
  }
  if (at === 1) return `Step 2: check every character → ${check.checks[1].ok ? "only letters, digits and _, fine" : `“${charLabel(check.badChar ?? "")}” is not allowed in a name`}.`;
  if (at === 2) return `Step 3: is it a keyword? → ${check.keyword ? `yes, ${name} is reserved by Python` : "no, so Python can use it as a name"}.`;
  return `Step 4: Python runs ${name} = 90 → ${check.ok ? `the box ${name} holds 90` : check.error}.`;
}

export function NamingDemo() {
  const [name, setName] = useState("total_marks");
  const [tried, setTried] = useState<Set<string>>(new Set(["total_marks"]));
  const [guess, setGuess] = useState<number | null>(null);
  const steps = useStepPlayer(4, "last");
  const at = steps.index;
  const check = checkName(name);
  const line = `${name} = 90`;
  const finished = at >= 3;
  const run: Run = !finished ? EMPTY_RUN : check.ok ? runProgram(`${line}\nprint(${name})`) : check.error ? errorRun(check.error) : EMPTY_RUN;
  const cases = runProgram("Marks = 90\nmarks = 75");
  const pick = (value: string) => {
    setName(value);
    setTried((current) => new Set(current).add(value));
  };

  const tone = (c: string, i: number) => {
    const firstBad = i === 0 && !check.checks[0].ok;
    const charBad = !/[A-Za-z0-9_]/.test(c);
    if (firstBad || (charBad && at >= 1) || (check.keyword && at >= 2)) return "is-bad";
    if (finished && check.ok) return "is-ok";
    if ((at === 0 && i === 0) || at === 1 || (at === 2 && !check.keyword)) return "is-look";
    return "";
  };

  return (
    <>
      <DemoFrame
        title="Name checker"
        caption="Type a variable name. Step through the three rules: the character that breaks a rule turns red."
        controls={
          <>
            <TryOwn label="Your variable name" value={name} onValue={pick} maxLength={20} check={(text) => (text ? null : "Type a name to check.")} examples={NAME_EXAMPLES.map((value) => ({ value }))} />
            <PredictHint spec={NAME_PREDICT} guess={guess} onGuess={setGuess} revealed={tried.has("2marks")} />
          </>
        }
        footer={
          <div className="py-pair">
            <div className="py-side">
              <CodeView label="main.py" lines={[{ code: line, tone: finished ? (check.ok ? "ok" : "bad") : "run" }, ...(check.ok ? [{ code: `print(${name})` }] : [])]} />
              <PyConsole run={run} empty="Step to the end to run the line." />
            </div>
            <div className="pv pv-mem" data-proof="case">
              <p className="pv-label">Case-sensitive: Marks = 90 and marks = 75</p>
              <VarBoxes items={Object.entries(cases.env).map(([key, value]) => ({ name: key, value: fmt(value), type: value.t, tone: key === "Marks" ? "main" : "alt" }))} />
            </div>
          </div>
        }
      >
        <div className="pv pv-stage">
          <NameTagPic name={name} ok={!!name && !check.checks.some((item, i) => i <= at && !item.ok)} />
          <div className="pv-chars" aria-label={`Characters of ${name}`}>
            {Array.from(name).map((c, i) => (
              <span key={`${name}-${i}`} className={`pv-char ${tone(c, i)}`} style={{ animationDelay: `${i * 30}ms` }}>
                {c === " " ? "␣" : c}
              </span>
            ))}
          </div>
          <ol className="pv-rules" data-proof="rules">
            {check.checks.map((item, i) => (
              <li key={item.label} className={i > at ? "is-wait" : item.ok ? `is-ok${i === at ? " is-now" : ""}` : `is-bad${i === at ? " is-now" : ""}`}>
                <span aria-hidden="true">{i > at ? i + 1 : item.ok ? "✓" : "✗"}</span> {item.label}
              </li>
            ))}
          </ol>
          {finished ? (
            <p key={name} className={check.ok ? "py-verdict is-ok" : "py-verdict is-bad"} role="status">
              <span className="py-verdict-mark" aria-hidden="true">
                {check.ok ? "✓" : "✗"}
              </span>
              <code>{name}</code>
              <span>{check.ok ? "Valid name" : `Invalid: ${check.rule}`}</span>
            </p>
          ) : null}
          <StepPlayer steps={steps} caption={nameCaption(name, check, at)} label="Check the rules one by one" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyvars"
        conceptId="py-naming"
        revealed={tried.size >= 3}
        items={[
          {
            kind: "spot",
            prompt: "Tap the valid variable names.",
            parts: ["total_marks", "2marks", "_count", "if", "total marks"],
            targets: [0, 2],
            explain: "A name starts with a letter or _, has only letters, digits and _, and is not a keyword.",
          },
          {
            kind: "choice",
            prompt: "Marks = 90 and marks = 75. How many variables are there?",
            options: ["Two: names are case-sensitive", "One: the second replaces the first"],
            answer: 0,
            explain: "Names are case-sensitive: Marks and marks are two different variables.",
            hint: "Python sees a capital M and a small m as different letters. Count the boxes below.",
            proof: '[data-proof="case"]',
          },
          {
            kind: "choice",
            prompt: "Why can't else be used as a variable name?",
            options: ["It is a Python keyword", "It is too short"],
            answer: 0,
            explain: "Python keywords such as if, else and True cannot be used as variable names.",
            hint: "Try the if chip and read the third rule.",
            proof: '[data-proof="rules"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------- 3 and 7. What + does depends on the types */

const PLUS = /^\s*("[^"]*"|'[^']*'|-?\d+(?:\.\d*)?|True|False)\s*\+\s*("[^"]*"|'[^']*'|-?\d+(?:\.\d*)?|True|False)\s*$/;

function plusProblem(text: string): string | null {
  if (!text.trim()) return "Type two values with + between them, like 5 + 3.";
  if (PLUS.test(text)) return null;
  if (!text.includes("+")) return "Put a + between the two values, like 5 + 3.";
  if ((text.match(/"/g)?.length ?? 0) % 2 || (text.match(/'/g)?.length ?? 0) % 2) return "Close the quotes around the text.";
  if (/\b(true|false)\b/.test(text)) return "Booleans start with a capital letter: True or False.";
  if (/[A-Za-z]/.test(text.replace(/"[^"]*"|'[^']*'|\bTrue\b|\bFalse\b/g, ""))) return 'Text needs quotes, like "5" or "hi".';
  return 'Use two values and one +, like "10" + 5.';
}

type PlusParts = { left: Tile; right: Tile; result: Tile | null; mode: "join" | "add" | "error"; run: Run; error: string | null };

function plusParts(expr: string): PlusParts {
  const m = PLUS.exec(expr)!;
  const left: Tile = { text: m[1], type: literalType(m[1]) ?? "str" };
  const right: Tile = { text: m[2], type: literalType(m[2]) ?? "str" };
  const run = runProgram(`print(${m[1]} + ${m[2]})`);
  const out = outputs(run)[0];
  const err = run.lines.find((line) => line.kind === "err");
  const error = err && err.kind === "err" ? err.text : null;
  if (out == null) return { left, right, result: null, mode: "error", run, error };
  const joined = left.type === "str" && right.type === "str";
  const value = evalExpr(`${m[1]} + ${m[2]}`).value;
  const type = (value?.t as VarType) ?? "int";
  return { left, right, result: { text: joined ? `"${out}"` : out, type }, mode: joined ? "join" : "add", run, error };
}

function plusCaption(p: PlusParts, at: number) {
  if (at === 0) return `Step 1: Python reads ${p.left.text} → ${whyType(p.left.type)}, so it is ${p.left.type}.`;
  if (at === 1) return `Step 2: Python reads ${p.right.text} → ${whyType(p.right.type)}, so it is ${p.right.type}.`;
  if (at === 2) {
    if (p.mode === "join") return "Step 3: str + str → both are text, so + joins them.";
    if (p.mode === "add") return `Step 3: ${p.left.type} + ${p.right.type} → both are numbers, so + adds them.`;
    return `Step 3: ${p.left.type} + ${p.right.type} → text and a number cannot be mixed.`;
  }
  if (p.result) return `Step 4: the result is ${p.result.text} (${p.result.type}).`;
  return `Step 4: Python stops → ${p.error}.`;
}

function PlusLab({
  title,
  caption,
  examples,
  start,
  predict,
  revealedWhen,
  concept,
  items,
  note,
}: {
  title: string;
  caption: string;
  examples: string[];
  start: string;
  predict: PredictSpec;
  revealedWhen: (seen: Set<string>) => boolean;
  concept: string;
  items: Challenge[];
  note: (p: PlusParts) => string;
}) {
  const [expr, setExpr] = useState(start);
  const [seen, setSeen] = useState<Set<string>>(new Set([start]));
  const [guess, setGuess] = useState<number | null>(null);
  const steps = useStepPlayer(4, "last");
  const p = plusParts(expr);
  const at = steps.index;
  const done = at >= 3;
  const plain = (text: string) => text.replace(/^["']|["']$/g, "");
  const pick = (value: string) => {
    setExpr(value);
    setSeen((current) => new Set(current).add(value.trim()));
    steps.go(0);
    steps.play();
  };

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn label="Your expression" value={expr} onValue={pick} check={plusProblem} maxLength={30} examples={examples.map((value) => ({ value }))} hint="Quotes make text (str). Without quotes, a number." />
            <Readout>{note(p)}</Readout>
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={revealedWhen(seen)} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={[{ code: `print(${p.left.text} + ${p.right.text})`, tone: done ? (p.mode === "error" ? "bad" : "ok") : "run" }]} />
            <div data-proof="out">
              <PyConsole run={done ? p.run : EMPTY_RUN} empty="Step to the end to see the output." />
            </div>
          </div>
        }
      >
        <div className="pv pv-stage">
          <PlusPic mode={p.mode} left={plain(p.left.text)} right={plain(p.right.text)} result={p.result ? plain(p.result.text) : null} />
          <div data-proof="art" className="pv-op">
            <OpArt left={p.left} right={p.right} mode={p.mode} result={p.result} stage={at} />
          </div>
          <div data-proof="steps">
            <StepPlayer steps={steps} caption={plusCaption(p, at)} label="How Python works out +" />
          </div>
        </div>
      </DemoFrame>
      <PracticeDock topicId="pyvars" conceptId={concept} revealed={revealedWhen(seen)} items={items} />
    </>
  );
}

export function WhyTypesDemo() {
  return (
    <PlusLab
      title="Same +, different data types"
      caption='Compare 5 + 3 with "5" + 3. Step through: Python reads each type first, and the types decide what + can do.'
      examples={["5 + 3", '"5" + 3', '"5" + "3"']}
      start="5 + 3"
      predict={{
        question: '"5" + 3: what happens?',
        options: ["8", "53", "TypeError"],
        answer: 2,
        explain: '"5" + 3 gives a TypeError because a string cannot be added to a number.',
      }}
      revealedWhen={(seen) => seen.size >= 2}
      concept="py-why"
      note={(p) => `${p.left.type} + ${p.right.type} → ${p.result ? p.result.text : "TypeError"}`}
      items={[
        {
          kind: "choice",
          prompt: "What does 5 + 3 give?",
          options: ["8", "53", "TypeError"],
          answer: 0,
          explain: "Mathematical operations can be performed on Integer values.",
          hint: "No quotes on either side, so both are numbers.",
          proof: '[data-proof="art"]',
        },
        {
          kind: "choice",
          prompt: 'Why does "5" + 3 stop with a TypeError?',
          options: ["A string cannot be added to a number", "5 and 3 are too small"],
          answer: 0,
          explain: "Mathematical operations work on Integer and Float values, but not directly on Strings.",
          hint: 'Look at the quotes around the 5: which type badge does it get?',
          proof: '[data-proof="art"]',
        },
        {
          kind: "choice",
          prompt: "What does a data type tell Python?",
          options: ["What kind of value is stored, and so how it can be used", "Where the value is printed"],
          answer: 0,
          explain: "The data type decides how the value can be used in a program.",
          hint: "Read step 3: the two types decide what + does.",
          proof: '[data-proof="steps"]',
        },
      ]}
    />
  );
}

/* ------------------------------------------------------- 4. The four data types */

const BOOK_NAMES = ["bookTitle", "price", "pages", "inStock"] as const;
type BookName = (typeof BOOK_NAMES)[number];
const BOOK_START: Record<BookName, string> = { bookTitle: '"Wings of Fire"', price: "299.5", pages: "180", inStock: "False" };
const BOOK_TRIES: { label: string; name: BookName; value: string }[] = [
  { label: "price = 299", name: "price", value: "299" },
  { label: "pages = 180.0", name: "pages", value: "180.0" },
  { label: 'inStock = "False"', name: "inStock", value: '"False"' },
  { label: "inStock = false", name: "inStock", value: "false" },
  { label: 'bookTitle = "1234"', name: "bookTitle", value: '"1234"' },
];

const FOUR_PREDICT: PredictSpec = {
  question: "You change pages = 180 to pages = 180.0. What type is pages now?",
  options: ["int", "float", "str"],
  answer: 1,
  explain: "A number with a decimal point is a Float.",
};

export function FourTypesDemo() {
  const [values, setValues] = useState<Record<BookName, string>>(BOOK_START);
  const [guess, setGuess] = useState<number | null>(null);
  const source = `${BOOK_NAMES.map((name) => `${name} = ${values[name]}`).join("\n")}\nprint(bookTitle, price, pages, inStock)\nprint(type(bookTitle), type(price))\nprint(type(pages), type(inStock))`;
  const r = useCodeRun(source, NO_INPUT, "last");
  const changed = BOOK_NAMES.some((name) => values[name] !== BOOK_START[name]);
  const set = (name: BookName, value: string) => setValues((current) => ({ ...current, [name]: value }));

  return (
    <>
      <DemoFrame
        wide
        title="Four boxes, four data types"
        caption="Edit a value: remove the quotes, add a decimal point, or change False to “False”. Step through book.py and watch each box get its type."
        controls={
          <>
            <Chips
              label="Try a change"
              options={BOOK_TRIES.map((item) => ({ value: item.label, label: item.label }))}
              value={BOOK_TRIES.find((item) => values[item.name] === item.value)?.label ?? null}
              onChange={(label) => {
                const item = BOOK_TRIES.find((entry) => entry.label === label)!;
                set(item.name, item.value);
              }}
            />
            <button type="button" className="button button-small ai-run" onClick={() => setValues(BOOK_START)} disabled={!changed}>
              Reset to the A1 values
            </button>
            <PredictHint spec={FOUR_PREDICT} guess={guess} onGuess={setGuess} revealed={values.pages.includes(".")} />
          </>
        }
        footer={
          <div data-proof="out">
            <PyConsole run={r.shown} />
          </div>
        }
      >
        <div className="pv py-pair py-pair-wide">
          <div className="py-side">
            <BookCardPic />
            <p className="pv-label">Your values · edit me</p>
            <div className="py-tboxes pv-tboxes">
              {BOOK_NAMES.map((name) => {
                const { value, error } = evalExpr(values[name]);
                const type = error ? "error" : (value?.t ?? "error");
                return (
                  <label key={name} className={`py-tbox is-${type}`} data-proof={`box-${name}`}>
                    <span className="py-box-label">{name}</span>
                    <input value={values[name]} maxLength={24} spellCheck={false} autoComplete="off" aria-label={`Value of ${name}`} onChange={(event) => set(name, event.target.value)} />
                    <span className="py-tbox-foot">
                      <TypeBadge key={type} type={type} />
                      {error ? <small className="py-tbox-err">{error.split(":")[0]}</small> : TYPE_OPTIONS.includes(type as VarType) ? <small className="pv-why">{whyType(type as VarType)}</small> : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          <div className="py-side">
            <CodeView label="book.py" lines={r.lines} />
            <div data-proof="mem">
              <VarBoxes items={r.vars} />
            </div>
            <StepPlayer steps={r.steps} caption={r.caption} label="Run book.py step by step" />
          </div>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyvars"
        conceptId="py-four"
        revealed={changed || r.steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "price = 299.5 is a…",
            options: ["Float", "Integer", "String"],
            answer: 0,
            explain: "It has a decimal point, so it is a Float (float).",
            hint: "Look for a decimal point in the price box.",
            proof: '[data-proof="box-price"]',
          },
          {
            kind: "choice",
            prompt: "Which is written correctly as a Boolean?",
            options: ["True", "true", '"True"'],
            answer: 0,
            explain: "Boolean values must start with a capital letter, without quotes: True or False.",
            hint: "Try the inStock = false chip and read its badge.",
            proof: '[data-proof="box-inStock"]',
          },
          {
            kind: "choice",
            prompt: 'Is "1234" a string or an integer?',
            options: ["A string, because it is inside quotes", "An integer, because it has digits"],
            answer: 0,
            explain: 'Even "1234" is a string because it is inside quotes.',
            hint: "Quotes always make text, whatever is inside them.",
            proof: '[data-proof="box-bookTitle"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 5. type() on six values */

const SIX = ['"45"', "45", "45.0", "True", '"True"', "-7"];
const SIX_TYPES = SIX.map((value) => literalType(value)!);
const SIX_WHY = [
  "Enclosed in quotes.",
  "A whole number without quotes.",
  "Has a decimal point (even though the decimal part is 0).",
  "One of the two Boolean values, without quotes.",
  "The quotes make it text, not a Boolean.",
  "Negative whole numbers are also integers.",
];
const TYPE_OPTIONS: VarType[] = ["str", "int", "float", "bool"];

const TYPEOF_PREDICT: PredictSpec = {
  question: 'Is "True" (with quotes) a bool?',
  options: ["Yes, it is True", "No, the quotes make it a str"],
  answer: 1,
  explain: '"True" is str, because the quotes make it text, not a Boolean.',
};

/** The questions Python's rules ask, in order, to find the type of a written value. */
const LADDER: { q: string; type: VarType; test: (v: string) => boolean }[] = [
  { q: "Is it inside quotes?", type: "str", test: (v) => /^["']/.test(v) },
  { q: "Is it True or False?", type: "bool", test: (v) => v === "True" || v === "False" },
  { q: "Does it have a decimal point?", type: "float", test: (v) => v.includes(".") },
  { q: "Is it a whole number?", type: "int", test: () => true },
];

export function TypeOfDemo() {
  const [guesses, setGuesses] = useState<Record<number, VarType>>({ 0: "str" });
  const [ran, setRan] = useState<Set<number>>(new Set([0]));
  const [guess, setGuess] = useState<number | null>(null);
  const [own, setOwn] = useState("45.0");
  const allRan = ran.size === SIX.length;
  const right = SIX.filter((_, index) => ran.has(index) && guesses[index] === SIX_TYPES[index]).length;
  const cardsRun = runProgram(SIX.map((value, index) => (ran.has(index) ? `print(type(${value}))` : "")).join("\n"));

  const value = own.trim();
  const decide = LADDER.findIndex((item) => item.test(value));
  const steps = useStepPlayer(decide + 2, "last");
  const at = steps.index;
  const found = at > decide;
  const ownType = literalType(value);
  const caption = found
    ? `Step ${at + 1}: print(type(${value})) shows <class '${ownType}'>.`
    : `Step ${at + 1}: ${LADDER[at].q.replace("Is it", `Is ${value}`).replace("Does it", `Does ${value}`)} ${at === decide ? `Yes → it is ${LADDER[at].type}.` : "No → ask the next question."}`;

  return (
    <>
      <DemoFrame
        title="Predict each type, then run type()"
        caption="Pick the type of each value, then press Run. The first card is done as an example."
        controls={
          <>
            <div className="stepper-bar">
              <button type="button" className="button button-primary ai-run" onClick={() => setRan(new Set(SIX.map((_, index) => index)))} disabled={allRan}>
                ▶ Run all
              </button>
              <button
                type="button"
                className="button button-small"
                onClick={() => {
                  setGuesses({ 0: "str" });
                  setRan(new Set([0]));
                }}
                disabled={ran.size === 1 && Object.keys(guesses).length === 1}
              >
                Reset
              </button>
            </div>
            <Readout>{`${right} of ${ran.size} right`}</Readout>
            <PyConsole run={cardsRun} label="Output · print(type(…))" />
            <PredictHint spec={TYPEOF_PREDICT} guess={guess} onGuess={setGuess} revealed={ran.has(4)} />
          </>
        }
        footer={
          <div className="pv py-pair">
            <div className="py-side">
              <TryOwn label="Your own value" value={own} onValue={(text) => setOwn(text)} check={literalProblem} maxLength={16} examples={["45.0", '"True"', "-7"].map((item) => ({ value: item }))} />
              <ol className="pv-ladder" data-proof="ladder" aria-label="Questions Python's rules ask">
                {LADDER.map((item, i) => {
                  const state = i > decide ? "is-skip" : i > at ? "is-wait" : i === decide ? "is-yes" : "is-no";
                  return (
                    <li key={item.q} className={`${state}${i === at ? " is-now" : ""}`}>
                      <span className="pv-ladder-q">{item.q}</span>
                      <span className="pv-ladder-a">{state === "is-yes" ? `Yes → ${item.type}` : state === "is-no" ? "No" : ""}</span>
                    </li>
                  );
                })}
              </ol>
              <StepPlayer steps={steps} caption={caption} label="Find the type step by step" />
            </div>
            <div className="py-side">
              <ParcelPic value={value} type={found ? ownType : null} />
              <PyConsole run={found ? runProgram(`print(type(${value}))`) : EMPTY_RUN} empty="Step to the end to run type()." />
            </div>
          </div>
        }
      >
        <ol className="py-cards pv-cards">
          {SIX.map((item, index) => {
            const done = ran.has(index);
            const mine = guesses[index];
            const state = done && mine ? (mine === SIX_TYPES[index] ? " is-right" : " is-wrong") : "";
            return (
              <li key={item} className={`py-card${state}`} data-proof={`card-${index}`} style={{ animationDelay: `${index * 90}ms` }}>
                <p className="py-card-head">
                  <code>type({item})</code>
                </p>
                <div className="py-card-picks" role="group" aria-label={`Type of ${item}`}>
                  {TYPE_OPTIONS.map((option) => (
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
                  <p className="py-card-out pv-card-out" style={{ animationDelay: `${index * 90}ms` }}>
                    <span>{mine ? (mine === SIX_TYPES[index] ? "✓" : "✕") : "→"}</span> {`<class '${SIX_TYPES[index]}'>`}
                  </p>
                ) : null}
                {done ? <p className="py-card-note">{SIX_WHY[index]}</p> : null}
              </li>
            );
          })}
        </ol>
      </DemoFrame>
      <PracticeDock
        topicId="pyvars"
        conceptId="py-typeof"
        revealed={allRan}
        items={[
          {
            kind: "choice",
            prompt: "What does print(type(45.0)) show?",
            options: ["<class 'float'>", "<class 'int'>"],
            answer: 0,
            explain: "45.0 has a decimal point, even though the decimal part is 0.",
            hint: "Look for the decimal point on the third card.",
            proof: '[data-proof="card-2"]',
          },
          {
            kind: "choice",
            prompt: "What type is -7?",
            options: ["int", "float", "str"],
            answer: 0,
            explain: "Negative whole numbers are also integers.",
            hint: "A minus sign does not add quotes or a decimal point.",
            proof: '[data-proof="card-5"]',
          },
          {
            kind: "choice",
            prompt: "How does Python decide the data type of a value?",
            options: ["From the way it is written", "From the variable's name"],
            answer: 0,
            explain: "Python decides the data type of a value from the way it is written.",
            hint: "Read the questions in the checker below: what do they look at?",
            proof: '[data-proof="ladder"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------- 6. Reassigning variables */

const traceSource = (second: string) => `score = 40\nscore = ${second}\nscore = score + 10\nbonus = score * 2\nprint(score, bonus)`;

const TRACE_PREDICT: PredictSpec = {
  question: "score = 40, then score = 55. What happens to 40?",
  options: ["It is replaced and no longer stored", "score keeps both 40 and 55"],
  answer: 0,
  explain: "When a variable is reassigned, the old value is replaced and is no longer stored in that variable.",
};

export function ReassignDemo() {
  const [second, setSecond] = useState("55");
  const [guess, setGuess] = useState<number | null>(null);
  const source = traceSource(second);
  const r = useCodeRun(source, NO_INPUT, "last");
  const at = r.steps.index;
  const traceRows = [1, 2, 3, 4].map((line) => {
    const env = runProgram(source, NO_INPUT, line).env;
    return { line, score: env.score ? fmt(env.score) : "–", bonus: env.bonus ? fmt(env.bonus) : "–" };
  });
  const history: string[] = [];
  for (let k = 1; k <= Math.min(at + 1, 3); k += 1) {
    const value = runProgram(source, NO_INPUT, k).env.score;
    if (value) history.push(fmt(value));
  }

  return (
    <>
      <DemoFrame
        title="Trace score and bonus"
        caption="Step through the program. The running line is amber, the new value flies into the box while the old one fades out, and the trace table fills in."
        controls={
          <>
            <TryOwn
              label="Your line 2: score = …"
              value={second}
              onValue={setSecond}
              inputMode="numeric"
              maxLength={3}
              check={(text) => (/^\d{1,3}$/.test(text.trim()) ? null : "Type a whole number from 0 to 999.")}
              examples={["55", "70", "0"].map((value) => ({ value }))}
            />
            <PredictHint spec={TRACE_PREDICT} guess={guess} onGuess={setGuess} revealed={r.steps.moved && at >= 1} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={r.lines} />
            <div data-proof="out">
              <PyConsole run={r.shown} />
            </div>
          </div>
        }
      >
        <div className="pv pv-stage">
          <ScoreboardPic history={history} />
          <div className="py-pair">
            <div data-proof="mem">
              <VarBoxes items={r.vars} />
            </div>
            <div className="comparison py-trace-table pv-trace">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Line</th>
                      <th scope="col">score</th>
                      <th scope="col">bonus</th>
                    </tr>
                  </thead>
                  <tbody>
                    {traceRows.map((row) => {
                      const shown = row.line <= at + 1;
                      return (
                        <tr key={row.line} className={shown ? (row.line === r.line ? "is-now" : undefined) : "is-later"}>
                          <th scope="row">{row.line}</th>
                          <td>{shown ? row.score : ""}</td>
                          <td>{shown ? row.bonus : ""}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div data-proof="steps">
            <StepPlayer steps={r.steps} caption={r.caption} label="Trace the program step by step" />
          </div>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyvars"
        conceptId="py-reassign"
        revealed={r.steps.moved && at >= r.steps.last}
        items={[
          {
            kind: "choice",
            prompt: "What is the final output of the program?",
            context: "Program: score = 40, then score = 55, then score = score + 10, then bonus = score * 2, then print(score, bonus).",
            options: ["65 130", "55 110", "40 80"],
            answer: 0,
            explain: "55 replaces 40, then score = 55 + 10 = 65, and bonus = 65 × 2 = 130, so it prints 65 130.",
            hint: "With line 2 as score = 55, step to the end and read the Output.",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "In score = score + 10, what does Python do first?",
            context: "Program: score = 40, then score = 55, then score = score + 10, then bonus = score * 2, then print(score, bonus).",
            options: ["Calculates the right side using the current value", "Clears score to 0"],
            answer: 0,
            explain: "The right side is calculated with the current value (55 + 10), then stored back in score.",
            hint: "Go to step 3 and read the caption: which value of score is used?",
            proof: '[data-proof="steps"]',
          },
          {
            kind: "choice",
            prompt: "After bonus = score * 2, what is score?",
            context: "Program: score = 40, then score = 55, then score = score + 10, then bonus = score * 2, then print(score, bonus).",
            options: ["65", "130"],
            answer: 0,
            explain: "score is 65 after score = score + 10. bonus = score * 2 stores 130 in bonus only, so score stays 65.",
            hint: "Line 4 stores into bonus only. Look at the score box.",
            proof: '[data-proof="mem"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------- 7. How the data type decides usage */

const USAGE_NOTES = (p: PlusParts) => (p.mode === "join" ? "Two strings: + joins them." : p.mode === "add" ? "Two numbers: + adds them." : "A string and a number: the program stops.");

export function UsageDemo() {
  return (
    <PlusLab
      title="Join, add or stop"
      caption="Pick or type an expression. Step through: + joins two strings, adds two numbers, and stops with a TypeError when they are mixed."
      examples={['"10" + "5"', "10 + 5", '"10" + 5']}
      start='"10" + "5"'
      predict={{
        question: '"10" + "5" gives…',
        options: ["15", "105", "TypeError"],
        answer: 1,
        explain: '"10" + "5" gives 105 because strings are joined.',
      }}
      revealedWhen={(seen) => seen.size >= 2}
      concept="py-usage"
      note={USAGE_NOTES}
      items={[
        {
          kind: "choice",
          prompt: 'What does "10" + 5 do?',
          options: ["Stops the program with a TypeError", "Gives 15", "Gives 105"],
          answer: 0,
          explain: 'Writing "10" + 5 would stop the program with a TypeError.',
          hint: "One side has quotes and the other does not. Try it and read the Output.",
          proof: '[data-proof="out"]',
        },
        {
          kind: "choice",
          prompt: "What does 10 + 5 give?",
          options: ["15", "105"],
          answer: 0,
          explain: "int and float values can be added.",
          hint: "No quotes, so both values are int.",
          proof: '[data-proof="art"]',
        },
        {
          kind: "choice",
          prompt: "What does + do with two strings?",
          options: ["Joins them", "Adds them"],
          answer: 0,
          explain: "With two strings, the + operator joins them instead of adding.",
          hint: 'Pick "10" + "5" and watch the two cards in the picture.',
          proof: '[data-proof="art"]',
        },
      ]}
    />
  );
}
