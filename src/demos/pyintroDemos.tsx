import "../styles/py-pyintro.css";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { BusPic, LetterPic, LockerPic, MachinesPic, ReceiptPic, RecipePic, SoftwareArt } from "./pyintroArt";
import { Chips, PracticeDock, PredictHint, type PredictSpec } from "./genaiPractice";
import { CodeEditor, CodeView, ExprLine, PyConsole, TypeBadge, evalExpr, exprSteps, fmt, outputs, runProgram, type Run, type ViewLine } from "./pyEngine";
import { highlightLine } from "./shared/syntax";
import { StepPlayer, useStepPlayer, type StepState } from "./shared/StepPlayer";
import { useCodeRun } from "./shared/CodeRunner";
import { TryOwn } from "./shared/TryOwn";

/* =============================================================================
 * Every program here runs on the site's own Python simulator (pyEngine), so the
 * output and the error wording match real Python.
 * ========================================================================== */

const NO_INPUTS: string[] = [];

/** A finished run that printed `outs` (and stopped with `error`, if given). For panels that show a fixed result. */
function runOf(outs: string[], error?: { text: string; line: number }): Run {
  return {
    lines: [...outs.map((text) => ({ kind: "out" as const, text })), ...(error ? [{ kind: "err" as const, text: error.text, line: error.line }] : [])],
    env: {},
    waiting: false,
    errorLine: error?.line ?? null,
    trace: [],
    conds: {},
    done: true,
  };
}

/** When `key` changes (new input from the student), replay the steps from the start. Not on first load. */
function useAutoPlay(steps: StepState, key: string) {
  const seen = useRef(key);
  useEffect(() => {
    if (seen.current === key) return;
    seen.current = key;
    steps.go(0);
    steps.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

type ActionLine = { code: ReactNode; tone?: ViewLine["tone"]; note?: ReactNode; action?: ReactNode };

/** Read-only code with line numbers and syntax colours, where a line may also carry a small action button. */
function ActionCodeView({ label, lines }: { label: string; lines: ActionLine[] }) {
  return (
    <figure className="code py-editor pyintro-actions">
      <figcaption>{label}</figcaption>
      <pre className="py-view">
        <code>
          {lines.map((line, index) => (
            <span key={index} className={line.tone ? `py-row is-${line.tone}` : "py-row"}>
              <span className="py-ln" aria-hidden="true">
                {index + 1}
              </span>
              <span className="py-src">{typeof line.code === "string" ? highlightLine(line.code, `${index}-`) : line.code}</span>
              {line.note ? <span className="py-note">{line.note}</span> : null}
              {line.action ?? null}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

/** Puts `marks` inside a line of code as highlighted spans. */
function marked(code: string, marks: string[]): ReactNode {
  const list = marks.filter(Boolean);
  if (!list.length) return code;
  const pattern = new RegExp(`(${list.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return code.split(pattern).map((piece, index) =>
    list.includes(piece) ? (
      <mark key={index} className="ai-hl">
        {piece}
      </mark>
    ) : (
      <Fragment key={index}>{highlightLine(piece, `${index}-`)}</Fragment>
    ),
  );
}

/* ------------------------------------------------------- 1. Software and code */

const MESSAGES = ["Hello World!", "Welcome to Python"];
const SUMS = ["10 + 5", "4 + 3", "150 + 150"];

const checkMessage = (text: string) => {
  if (!text.trim()) return "Type a short message to display.";
  if (/["'\\]/.test(text)) return "Leave out quote marks: the code adds them for you.";
  return null;
};
const checkSum = (text: string) => (/^\s*\d{1,5}\s*\+\s*\d{1,5}\s*$/.test(text) ? null : "Type two whole numbers joined by +, for example 10 + 5.");

const SOFTWARE_PREDICT: PredictSpec = {
  question: "Who writes the code, and who runs it?",
  options: ["The programmer writes it; the computer runs it", "The computer writes it; the programmer runs it"],
  answer: 0,
  explain: "Code is the set of instructions a programmer writes. Software is those instructions given to the computer to perform tasks.",
};

export function SoftwareDemo() {
  const [task, setTask] = useState<"message" | "add">("message");
  const [message, setMessage] = useState(MESSAGES[0]);
  const [sum, setSum] = useState(SUMS[0]);
  const [guess, setGuess] = useState<number | null>(null);
  const steps = useStepPlayer(4, "last");
  const step = steps.index;

  const [a = "0", b = "0"] = sum.split("+").map((part) => part.trim());
  const code = task === "message" ? `print("${message}")` : `print(${a} + ${b})`;
  const result = outputs(runProgram(code))[0] ?? "";
  const instruction = task === "message" ? `Display ${message} on the screen` : `Add two numbers: ${a} and ${b}`;
  useAutoPlay(steps, code);

  const captions = [
    `Step 1: The programmer decides the task → ${instruction}.`,
    `Step 2: The task is written as code in a programming language (Python) → ${code}`,
    task === "message" ? "Step 3: The computer runs the code. print() takes the text inside the quotes." : `Step 3: The computer runs the code. print() works out ${a} + ${b} first.`,
    `Step 4: The app shows the result on the screen → ${result}`,
  ];

  return (
    <>
      <DemoFrame
        title="From a task to software"
        caption="Step through it: the programmer decides the task, writes it as code, the computer runs it and the app shows the result. Then type your own task."
        controls={
          <>
            <Segmented
              label="Task"
              value={task}
              onChange={setTask}
              options={[
                { value: "message", label: "Show a message" },
                { value: "add", label: "Add two numbers" },
              ]}
            />
            {task === "message" ? (
              <TryOwn label="Try your own message" value={message} onValue={setMessage} check={checkMessage} maxLength={24} examples={MESSAGES.map((value) => ({ value }))} />
            ) : (
              <TryOwn label="Try your own numbers" value={sum} onValue={setSum} check={checkSum} maxLength={13} examples={SUMS.map((value) => ({ value }))} />
            )}
            <PredictHint spec={SOFTWARE_PREDICT} guess={guess} onGuess={setGuess} revealed={steps.moved} />
          </>
        }
      >
        <div className="pyintro pyintro-stack">
          <div data-proof="art">
            <SoftwareArt step={step} result={result} />
          </div>
          <StepPlayer steps={steps} caption={captions[step]} label="From a task to software, step by step" />
          <dl className="ai-card py-trace pyintro-trace">
              <div className={step === 0 ? "is-now" : undefined}>
                <dt>Instruction</dt>
                <dd>{instruction}</dd>
              </div>
              <div data-proof="code" className={step >= 1 ? (step === 1 ? "is-now" : undefined) : "is-waiting"}>
                <dt>Code</dt>
                <dd>
                  <code>{highlightLine(code)}</code>
                </dd>
              </div>
              <div className={step >= 3 ? "is-result is-now" : "is-waiting"}>
                <dt>Result</dt>
                <dd>{step >= 3 ? <strong key={result}>{result}</strong> : "…"}</dd>
              </div>
          </dl>
          <RecipePic step={step} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyintro"
        conceptId="py-software"
        revealed={steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "A calculator app is an example of…",
            options: ["Software", "A programming language", "An error"],
            answer: 0,
            explain: "Software is a set of instructions given to hardware to perform tasks, for example a calculator app or a web browser.",
            hint: "It is a set of instructions running on a phone or computer, like the app at the end of the picture.",
            proof: '[data-proof="art"]',
          },
          {
            kind: "spot",
            prompt: "Tap the two examples of software.",
            parts: ["A calculator app", 'print("Hello World!")', "A web browser"],
            targets: [0, 2],
            explain: 'A calculator app and a web browser are software. print("Hello World!") is a line of code.',
          },
          {
            kind: "choice",
            prompt: "What is code?",
            options: ["The set of instructions a programmer writes in a programming language", "The screen that shows the result"],
            answer: 0,
            explain: "Code is the set of instructions a programmer writes in a programming language to create software.",
            hint: "Look at step 2: who writes it, and in what?",
            proof: '[data-proof="code"]',
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------- 2. Python vs Java */

/** Which Java lines Python does not need (the class and the main method, opened and closed). */
const JAVA_EXTRA = [true, true, false, true, true];

const VS_PREDICT: PredictSpec = {
  question: "Both programs print the same message. Which one needs fewer lines?",
  options: ["Java", "Python", "Both need the same"],
  answer: 1,
  explain: "Java needs about 5 lines (class, main method, println). Python needs only 1 line using print().",
};

export function VsJavaDemo() {
  const [message, setMessage] = useState(MESSAGES[0]);
  const [guess, setGuess] = useState<number | null>(null);
  const steps = useStepPlayer(6, "last");
  const i = steps.index;
  const done = i >= 5;
  const java = ["class Main {", "    public static void main(String[] args) {", `        System.out.println("${message}");`, "    }", "}"];
  const python = `print("${message}")`;
  useAutoPlay(steps, message);

  const captions = [
    "Step 1: Java line 1, class Main {, opens a class definition. Python does not need it.",
    "Step 2: Java line 2 declares the main method. Python does not need it.",
    `Step 3: Java line 3, System.out.println(), prints ${message}. This is the line that does the work.`,
    "Step 4: Java line 4 closes the main method. Python does not need it.",
    "Step 5: Java line 5 closes the class. Python does not need it.",
    `Step 6: Python does the same job in 1 line with print(). Same output → ${message}`,
  ];

  const javaLines: ViewLine[] = java.map((code, n) => {
    if (n === i && !done) return { code, tone: "run", note: JAVA_EXTRA[n] ? "not needed in Python" : "prints" };
    if (n < i || done) {
      return JAVA_EXTRA[n] ? { code: <span className="pyintro-strike">{highlightLine(code, `j${n}-`)}</span>, tone: "skip" } : { code, tone: "ok", note: "prints" };
    }
    return { code };
  });

  return (
    <>
      <DemoFrame
        wide
        title="Hello World! in Java and in Python"
        caption="Step through the Java program line by line, then see Python do the same job in one line. Type your own message to print."
        controls={
          <>
            <TryOwn label="Try your own message" value={message} onValue={setMessage} check={checkMessage} maxLength={24} examples={MESSAGES.map((value) => ({ value }))} />
            <Readout>{`Java ${java.length} lines · Python 1 line\nSame output: ${message}`}</Readout>
            <PredictHint spec={VS_PREDICT} guess={guess} onGuess={setGuess} revealed={steps.moved} />
          </>
        }
      >
        <div className="pyintro pyintro-stack">
          <div className="py-pair">
            <section className="py-side" data-proof="java">
              <p className="versus-title">
                Java <span className="py-count is-bad">{java.length} lines</span>
              </p>
              <CodeView label="Main.java" lines={javaLines} />
              <PyConsole run={runOf(i >= 2 ? [message] : [])} empty="Line 3 has not run yet." />
            </section>
            <section className="py-side" data-proof="python">
              <p className="versus-title">
                Python <span className="py-count">1 line</span>
              </p>
              <CodeView label="main.py" lines={[{ code: python, tone: done ? "ok" : undefined, note: done ? "print() only" : undefined }]} />
              <PyConsole run={runOf(done ? [message] : [])} empty="Runs in step 6." />
            </section>
          </div>
          <StepPlayer steps={steps} caption={captions[i]} label="Read the Java program line by line" />
          <div className="pyintro-duo">
            <LetterPic done={done} />
            {done ? (
              <p className="board-ok pyintro-msg" role="status" data-proof="outs">
                Same output in both. Python does not need the class definition or the main method declaration. Less code means faster writing, easier reading and fewer chances of mistakes.
              </p>
            ) : (
              <p className="panel-note pyintro-msg" data-proof="outs">
                Crossed-out lines are the ones Python does not need.
              </p>
            )}
          </div>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyintro"
        conceptId="py-vs-java"
        revealed={steps.moved}
        items={[
          {
            kind: "spot",
            prompt: "Tap the Java lines that Python does not need.",
            parts: java.map((line, index) => `${index + 1}  ${line.trim()}`),
            targets: [0, 1, 3, 4],
            explain: "Lines 1–2 open the class and the main method, and lines 4–5 close them. Only line 3 prints.",
          },
          {
            kind: "choice",
            prompt: "Which Java parts does Python not need to print a message?",
            options: ["A class definition and a main method declaration", "Quotes around the text"],
            answer: 0,
            explain: "Java needs a class definition, a main method declaration and System.out.println(); Python needs only print().",
            hint: "Look at the crossed-out Java lines 1, 2, 4 and 5. Python still uses quotes.",
            proof: '[data-proof="java"]',
          },
          {
            kind: "choice",
            prompt: "Why is less code better?",
            options: ["Faster writing, easier reading and fewer chances of mistakes", "It gives a different output"],
            answer: 0,
            explain: "Both programs give the same output. Less code is faster to write, easier to read and has fewer chances of mistakes.",
            hint: "Compare the two Output panels: are they different?",
            proof: '[data-proof="outs"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 3. The print() function */

const PRINT_START = 'print("Welcome to Python")\nprint("Hello World!")\nprint(4 * 3)';
const PRINT_ADD = ['print("Hello")', "print(3 * 150)", 'print("Total Fare:", 3 * 150)', "print(10 + 5)"];
const MAX_LINES = 12;

const PRINT_PREDICT: PredictSpec = {
  question: "The program has 3 print() statements. How many lines of output appear?",
  options: ["1 line", "3 lines", "6 lines"],
  answer: 1,
  explain: "Each print() statement shows its output on a new line.",
};

export function PrintDemo() {
  const [source, setSource] = useState(PRINT_START);
  const [edited, setEdited] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const r = useCodeRun(source, NO_INPUTS, "last");
  const prints = source.split("\n").filter((line) => /^\s*print\s*\(/.test(line)).length;
  const printed = outputs(r.full).length;
  useAutoPlay(r.steps, source);

  function change(value: string) {
    if (value.split("\n").length > MAX_LINES) return;
    setSource(value);
    setEdited(true);
  }

  const caption = r.caption.includes(" prints ") ? `${r.caption.replace(/\.$/, "")} on a new line.` : r.caption;

  return (
    <>
      <DemoFrame
        title="Run print() line by line"
        caption="Step through the program: each print() runs in order and its output starts on a new line. Then edit the code below or add a line."
        controls={
          <>
            <Chips label="Add a line" options={PRINT_ADD.map((value) => ({ value, label: value }))} value={null} onChange={(value) => change(`${source.replace(/\n+$/, "")}\n${value}`)} />
            <div className="stepper-bar">
              <button type="button" className="button button-small" onClick={() => change(source.split("\n").slice(0, -1).join("\n"))} disabled={!source.trim()}>
                Remove last line
              </button>
              <button
                type="button"
                className="button button-small"
                onClick={() => {
                  setSource(PRINT_START);
                  setEdited(true);
                }}
                disabled={source === PRINT_START}
              >
                Reset
              </button>
            </div>
            <Readout>{r.full.errorLine ? `Stopped at line ${r.full.errorLine}` : `${prints} print() → ${printed} ${printed === 1 ? "line" : "lines"} of output`}</Readout>
            <p className="panel-note">Text in quotes. Numbers and calculations without quotes.</p>
            <PredictHint spec={PRINT_PREDICT} guess={guess} onGuess={setGuess} revealed={edited || r.steps.moved} />
          </>
        }
        footer={
          <div className="pyintro-own">
            <p className="field-label">Try your own code: edit it here (up to {MAX_LINES} lines)</p>
            <CodeEditor value={source} onChange={change} />
          </div>
        }
      >
        <div className="pyintro pyintro-stack">
          <div data-proof="code">
            <CodeView label="main.py" lines={r.lines} />
          </div>
          <div className="pyintro-duo">
            <div data-proof="out">
              <PyConsole run={r.shown} />
            </div>
            <ReceiptPic lines={outputs(r.shown)} />
          </div>
          <StepPlayer steps={r.steps} caption={caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyintro"
        conceptId="py-print"
        revealed={edited || r.steps.moved}
        items={[
          {
            kind: "choice",
            prompt: 'What will this print?  print("Welcome to Python")',
            options: ["Welcome to Python", '"Welcome to Python"', 'print("Welcome to Python")'],
            answer: 0,
            explain: "print() displays the text inside the quotes, without the quotes.",
            hint: "Look at line 1 of the Output: are the quotes there?",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: 'A program has print("Hi") and then print("Bye"). How does the output look?',
            options: ["Hi and Bye on separate lines", "HiBye on one line"],
            answer: 0,
            explain: "Each print() statement shows its output on a new line.",
            hint: "Count the print() lines and the Output lines.",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "Which of these must be written inside quotes?",
            options: ["Text, such as Welcome", "The number 12", "The calculation 4 * 3"],
            answer: 0,
            explain: "Text must be inside quotes; numbers and calculations can be written without quotes.",
            hint: "In the code, line 3 has no quotes and still works. Which one is words?",
            proof: '[data-proof="code"]',
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------- 4. Quotes vs no quotes */

const EXPRESSIONS = ["4 * 3", "10 + 5", "7 * 2", "3 * 150"];

function checkExpr(text: string) {
  if (!text.trim()) return "Type a calculation, for example 4 * 3.";
  if (!/^[\d\s+\-*/().]+$/.test(text)) return "Use only numbers and + - * / ( ).";
  if (!/\d\s*[+\-*/]+\s*[\d(]/.test(text)) return "Add an operator between two numbers, for example 4 * 3.";
  const { error } = evalExpr(text);
  if (error) return error.startsWith("ZeroDivisionError") ? "Dividing by 0 is not allowed: Python would stop with ZeroDivisionError." : "That calculation is not complete yet.";
  return null;
}

const QUOTES_PREDICT: PredictSpec = {
  question: "You put quotes around 4 * 3. What will print?",
  options: ["12", "4 * 3", "NameError"],
  answer: 1,
  explain: "With quotes, 4 * 3 is a string (plain text), so it is displayed exactly as written.",
};

type QStep = { caption: string; at: number; printed: boolean };

export function QuotesDemo() {
  const [expr, setExpr] = useState(EXPRESSIONS[0]);
  const [quoted, setQuoted] = useState(false);
  const [triedQuotes, setTriedQuotes] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const calc = useMemo(() => exprSteps(expr), [expr]);
  const finalValue = calc[calc.length - 1].value;
  const result = finalValue ? fmt(finalValue) : "";
  const plain = `print(${expr})`;
  const withQuotes = `print('${expr}')`;
  const code = quoted ? withQuotes : plain;

  const list: QStep[] = quoted
    ? [
        { caption: `Step 1: Python reads ${withQuotes}. The quotes say: this is a string (plain text).`, at: 0, printed: false },
        { caption: `Step 2: Nothing is calculated. The text stays exactly ${expr}.`, at: 0, printed: false },
        { caption: `Step 3: print() shows ${expr} exactly as written, without the quotes.`, at: 0, printed: true },
      ]
    : [
        { caption: `Step 1: Python reads ${plain}. No quotes, so ${expr} is a calculation.`, at: 0, printed: false },
        ...calc.slice(1).map((s, k) => ({ caption: `Step ${k + 2}: calculate first → ${s.note ?? ""}.`, at: k + 1, printed: false })),
        { caption: `Step ${calc.length + 1}: print() shows the answer ${result}.`, at: calc.length - 1, printed: true },
      ];
  const steps = useStepPlayer(list.length, "last");
  const cur = list[steps.index];
  useAutoPlay(steps, `${expr}|${quoted}`);

  return (
    <>
      <DemoFrame
        title="Add or remove the quotes"
        caption="Switch the quotes on and off and step through. Without quotes Python calculates first; with quotes it prints the text as it is."
        controls={
          <>
            <Segmented
              label="Quotes"
              value={quoted ? "on" : "off"}
              onChange={(value) => {
                setQuoted(value === "on");
                if (value === "on") setTriedQuotes(true);
              }}
              options={[
                { value: "off", label: "No quotes" },
                { value: "on", label: "With quotes ' '" },
              ]}
            />
            <TryOwn label="Try your own calculation" value={expr} onValue={setExpr} check={checkExpr} maxLength={20} examples={EXPRESSIONS.slice(0, 3).map((value) => ({ value }))} />
            <dl className="measures">
              <div>
                <dt>{plain}</dt>
                <dd>{result}</dd>
              </div>
              <div>
                <dt>{withQuotes}</dt>
                <dd>{expr}</dd>
              </div>
            </dl>
            <PredictHint spec={QUOTES_PREDICT} guess={guess} onGuess={setGuess} revealed={triedQuotes} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={[{ code: quoted ? marked(code, ["'"]) : code, note: quoted ? "string (plain text)" : "calculation" }]} />
            <div data-proof="out">
              <PyConsole run={runOf(cur.printed ? [quoted ? expr : result] : [])} empty="print() runs in the last step." />
            </div>
          </div>
        }
      >
        <div className="pyintro pyintro-stack">
          <MachinesPic quoted={quoted} code={code} result={quoted ? expr : result} done={cur.printed || (!quoted && cur.at === calc.length - 1 && steps.index > 0)} />
          <div className="pyintro-expr" data-proof="expr">
            {quoted ? (
              <p key="text" className="pyintro-text">
                <span className="pyintro-q">'</span>
                <span>{expr}</span>
                <span className="pyintro-q">'</span>
                <TypeBadge type="str" />
              </p>
            ) : (
              <figure className="code pyintro-exprbox">
                <figcaption>Python works out</figcaption>
                <ExprLine step={calc[cur.at]} />
              </figure>
            )}
          </div>
          <StepPlayer steps={steps} caption={cur.caption} label="What Python does, step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyintro"
        conceptId="py-quotes"
        revealed={triedQuotes}
        items={[
          {
            kind: "choice",
            prompt: "What will print(7 * 2) display?",
            options: ["14", "7 * 2"],
            answer: 0,
            explain: "No quotes, so 7 * 2 is calculated first.",
            hint: "There are no quotes, so which machine does it go to?",
            proof: '[data-proof="expr"]',
          },
          {
            kind: "choice",
            prompt: "What will print('10 + 5') display?",
            options: ["15", "10 + 5"],
            answer: 1,
            explain: "Anything inside quotes is printed as it is.",
            hint: "Look at the quotes around 10 + 5.",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "Which line displays 450?",
            options: ["print(3 * 150)", "print('3 * 150')"],
            answer: 0,
            explain: "Without quotes the expression is calculated first: 3 × 150 = 450.",
            hint: "450 is an answer, so the line must be calculated.",
            proof: '[data-proof="expr"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------- 5. Missing quotes and NameError */

const OTHER_WORDS = ["Python", "Warangal"];
const WORD_EXAMPLES = ["Hello", "World", "Ravi"];
const PY_WORDS = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "),
);
const PY_FUNCS = new Set(["print", "input", "int", "float", "str", "type"]);

function checkWord(text: string) {
  if (!/^[A-Za-z_]\w*$/.test(text)) return "Use one word: letters, digits or _ only, with no spaces, not starting with a digit.";
  if (PY_WORDS.has(text)) return `${text} is a special Python word. Try another word.`;
  if (PY_FUNCS.has(text)) return `${text} is the name of a built-in function. Try another word.`;
  return null;
}

type NStep = { line: number; phase: "print" | "read" | "look" | "stop"; caption: string };

function nameSteps(words: string[], fixed: boolean[]): NStep[] {
  const list: NStep[] = [];
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (fixed[i]) {
      list.push({ line: i, phase: "print", caption: `line ${i + 1}: "${w}" has quotes, so it is a string → prints ${w}.` });
      continue;
    }
    list.push({ line: i, phase: "read", caption: `line ${i + 1}: ${w} has no quotes, so Python thinks ${w} is the name of a variable.` });
    list.push({ line: i, phase: "look", caption: `Python looks for a variable named ${w}. There is none.` });
    list.push({
      line: i,
      phase: "stop",
      caption: `NameError: name '${w}' is not defined → the program stops${i < words.length - 1 ? `, so line ${i + 2} onwards does not run` : ""}.`,
    });
    break;
  }
  return list.map((s, k) => ({ ...s, caption: `Step ${k + 1}: ${s.caption}` }));
}

const NAME_PREDICT: PredictSpec = {
  question: "Line 1 has an error. Do lines 2 and 3 still run?",
  options: ["Yes, they still print", "No, the program stops at the error"],
  answer: 1,
  explain: "The program stops with an error, so nothing after line 1 runs until it is fixed.",
};

export function NameErrorDemo() {
  const [word, setWord] = useState("Hello");
  const [fixed, setFixed] = useState<boolean[]>([false, false, false]);
  const [guess, setGuess] = useState<number | null>(null);
  const words = [word, ...OTHER_WORDS];
  const lines = words.map((w, index) => (fixed[index] ? `print("${w}")` : `print(${w})`));
  const full = runProgram(lines.join("\n"));
  const broken = full.errorLine != null ? full.errorLine - 1 : null;
  const fixedCount = fixed.filter(Boolean).length;
  const fix = (index: number) => setFixed((current) => current.map((value, i) => (i === index ? true : value)));

  const list = nameSteps(words, fixed);
  const steps = useStepPlayer(list.length, "last");
  const cur = list[steps.index];
  const sofar = list.slice(0, steps.index + 1);
  const printedWords = sofar.filter((s) => s.phase === "print").map((s) => words[s.line]);
  const stopped = cur.phase === "stop";
  const errLine = full.lines.find((line) => line.kind === "err");
  const shown = runOf(printedWords, stopped && errLine && errLine.kind === "err" ? { text: errLine.text, line: errLine.line } : undefined);
  useAutoPlay(steps, word);

  return (
    <>
      <DemoFrame
        title="Fix the NameError"
        caption="Each word is missing its quotes. Step through: Python reads it as a variable name, looks for it, finds none and stops. Then fix the line the error points to."
        controls={
          <>
            <TryOwn
              label="Try your own word on line 1"
              value={word}
              onValue={(value) => {
                setWord(value);
                setFixed((current) => [false, current[1], current[2]]);
              }}
              check={checkWord}
              maxLength={15}
              examples={WORD_EXAMPLES.map((value) => ({ value }))}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => broken != null && fix(broken)} disabled={broken == null}>
              {broken != null ? `✎ Fix it: add quotes on line ${broken + 1}` : "✓ All fixed"}
            </button>
            <div className="stepper-bar">
              <button type="button" className="button button-small" onClick={() => setFixed(words.map(() => true))} disabled={broken == null}>
                Fix all
              </button>
              <button type="button" className="button button-small" onClick={() => setFixed(words.map(() => false))} disabled={fixedCount === 0}>
                Break it again
              </button>
            </div>
            <Readout>{`Fixed ${fixedCount} of ${words.length} lines`}</Readout>
            <PredictHint spec={NAME_PREDICT} guess={guess} onGuess={setGuess} revealed={fixedCount >= 1} />
          </>
        }
      >
        <div className="pyintro pyintro-stack">
          <div data-proof="lockers">
            <LockerPic word={words[cur.line]} phase={cur.phase} />
          </div>
          <div data-proof="code">
            <ActionCodeView
              label="main.py"
              lines={lines.map((code, index) => {
                const now = index === cur.line;
                const after = stopped && index > cur.line;
                return {
                  code: fixed[index] ? marked(code, ['"']) : code,
                  tone: now ? (stopped ? "bad" : "run") : index < cur.line ? "ok" : after ? "skip" : undefined,
                  note: now && stopped ? "← stopped here" : now && cur.phase === "look" ? "looking for a variable…" : after ? "not run" : fixed[index] && index <= cur.line ? "✓ fixed" : undefined,
                  action:
                    index === broken ? (
                      <button type="button" className="py-fix" onClick={() => fix(index)}>
                        Fix it
                      </button>
                    ) : null,
                };
              })}
            />
          </div>
          <div data-proof="out">
            <PyConsole run={shown} />
          </div>
          <StepPlayer steps={steps} caption={cur.caption} label="How Python handles each line" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyintro"
        conceptId="py-nameerror"
        revealed={fixedCount >= 1 || steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "Fix this line: print(Hello)",
            options: ['print("Hello")', "print(Hello!)", "Print(Hello)"],
            answer: 0,
            explain: 'Correct form: print("Hello") displays Hello.',
            hint: "Python must see Hello as text, not as a name. What marks text?",
            proof: '[data-proof="code"]',
          },
          {
            kind: "choice",
            prompt: "Why does print(Hello) give a NameError?",
            options: ["Python thinks Hello is the name of a variable, and no such variable exists", "Python cannot print words"],
            answer: 0,
            explain: "Without quotes, Hello is read as a variable name. No variable named Hello exists, so the program stops.",
            hint: "Watch the lockers: what is Python looking for?",
            proof: '[data-proof="lockers"]',
          },
          {
            kind: "choice",
            prompt: 'What does print("Hello") display?',
            options: ["Hello", '"Hello"', "NameError: name 'Hello' is not defined"],
            answer: 0,
            explain: "Quotes tell Python it is a string, printed exactly as written (without the quotes).",
            hint: "Fix line 1 and look at the Output: are the quotes printed?",
            proof: '[data-proof="out"]',
          },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------- 6. Formatted output: bus ticket */

type TicketLineId = "head" | "from" | "to" | "count" | "fare" | "typed" | "quoted";
const TICKET_ORDER: TicketLineId[] = ["head", "from", "to", "count", "fare"];
const PRICE = 150;

function ticketCode(id: TicketLineId, tickets: number) {
  switch (id) {
    case "head":
      return 'print("CITY BUS TICKET")';
    case "from":
      return 'print("From: Hyderabad")';
    case "to":
      return 'print("To: Warangal")';
    case "count":
      return `print("Tickets: ${tickets}")`;
    case "fare":
      return `print("Total Fare:", ${tickets} * ${PRICE})`;
    case "typed":
      return 'print("Total Fare: 450")';
    case "quoted":
      return `print("Total Fare:", "${tickets} * ${PRICE}")`;
  }
}

function expectedTicket(tickets: number) {
  return ["CITY BUS TICKET", "From: Hyderabad", "To: Warangal", `Tickets: ${tickets}`, `Total Fare: ${tickets * PRICE}`];
}

const checkTickets = (text: string) => (/^\d{1,2}$/.test(text) && Number(text) >= 1 && Number(text) <= 10 ? null : "Type a whole number of tickets from 1 to 10.");

const TICKET_PREDICT: PredictSpec = {
  question: "You change the tickets from 3 to 4. Do you have to work out the new fare yourself?",
  context: 'The ticket program prints the fare with print("Total Fare:", 3 * 150): 3 tickets at 150 each.',
  options: ["Yes, type 600", "No, Python calculates 4 * 150"],
  answer: 1,
  explain: "The fare is computed by Python, so only the calculation changes to 4 * 150 and the fare updates to 600 by itself.",
};

function TicketOutput({ lines, expected }: { lines: string[]; expected: string[] }) {
  return (
    <figure className="code py-console" aria-live="polite">
      <figcaption>
        <span>Output</span>
        <span className="py-console-dot" aria-hidden="true" />
      </figcaption>
      <pre>
        <code className="py-console-out">
          {lines.length === 0 ? <span className="py-dim">Nothing printed yet.</span> : null}
          {lines.map((text, index) => {
            const ok = text === expected[index];
            return (
              <span key={`${index}-${text}`} className={ok ? "py-out is-ok" : "py-out is-bad"}>
                <span className="py-mark" aria-label={ok ? "matches" : "does not match"}>
                  {ok ? "✓" : "✕"}
                </span>
                {text || " "}
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}

export function TicketDemo() {
  const [program, setProgram] = useState<TicketLineId[]>(["head", "from", "to"]);
  const [tickets, setTickets] = useState(3);
  const [changedTickets, setChangedTickets] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const expected = expectedTicket(tickets);
  const source = program.map((id) => ticketCode(id, tickets)).join("\n");
  const r = useCodeRun(source, NO_INPUTS, "last");
  const fullOut = outputs(r.full);
  const shownOut = program.length ? outputs(r.shown) : [];
  const matching = fullOut.filter((text, index) => text === expected[index]).length;
  const exact = fullOut.length === expected.length && matching === expected.length;
  const calculated = program.includes("fare") && !program.includes("typed");
  const pool = (["count", "fare", "typed", "quoted", "head", "from", "to"] as TicketLineId[]).filter((id) => !program.includes(id));
  const revealed = changedTickets && program.includes("fare");
  useAutoPlay(r.steps, source);

  const currentId = r.line ? program[r.line - 1] : null;
  const caption = !program.length
    ? "Add a print() line to start the ticket."
    : currentId === "fare"
      ? `Step ${r.steps.index + 1}: line ${r.line} works out ${tickets} * ${PRICE} = ${tickets * PRICE} first, then prints "Total Fare:" and ${tickets * PRICE} with one space between them.`
      : currentId === "quoted"
        ? `Step ${r.steps.index + 1}: line ${r.line} has "${tickets} * ${PRICE}" in quotes, so it prints the text, not the answer.`
        : r.caption;

  const move = (index: number) =>
    setProgram((current) => {
      const next = [...current];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });

  return (
    <>
      <DemoFrame
        title="Build the bus ticket"
        caption="Add print() lines in order until the output matches the expected ticket exactly, and step through to watch it print. Then change the number of tickets."
        controls={
          <>
            <div className="field">
              <span className="field-label">Add a print() line</span>
              <div className="py-picks">
                {pool.map((id) => (
                  <button key={id} type="button" className="py-pick" onClick={() => setProgram((current) => [...current, id])}>
                    + <code>{ticketCode(id, tickets)}</code>
                  </button>
                ))}
                {pool.length === 0 ? <span className="panel-note">All lines are in the program.</span> : null}
              </div>
            </div>
            <TryOwn
              label="Try your own number of tickets"
              value={String(tickets)}
              onValue={(value) => {
                setTickets(Number(value));
                setChangedTickets(true);
              }}
              check={checkTickets}
              inputMode="numeric"
              maxLength={2}
              examples={["3", "4", "6"].map((value) => ({ value }))}
            />
            <Readout>{`Fare = ${tickets} × ${PRICE} = ${tickets * PRICE}\nworked out by Python, not typed`}</Readout>
            <div className="stepper-bar">
              <button type="button" className="button button-small" onClick={() => setProgram(TICKET_ORDER)} disabled={exact && calculated}>
                Show the answer
              </button>
              <button
                type="button"
                className="button button-small"
                onClick={() => {
                  setProgram(["head", "from", "to"]);
                  setTickets(3);
                }}
              >
                Reset
              </button>
            </div>
            <PredictHint spec={TICKET_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
      >
        <div className="pyintro pyintro-stack">
          <BusPic tickets={tickets} price={PRICE} />
          <div data-proof="code">
            <ActionCodeView
              label="ticket.py"
              lines={program.map((id, index) => {
                const code = ticketCode(id, tickets);
                return {
                  code: id === "fare" ? marked(code, [`${tickets} * ${PRICE}`]) : code,
                  tone: r.line === index + 1 ? "run" : id === "typed" || id === "quoted" ? "bad" : undefined,
                  note: id === "fare" ? "calculated" : id === "typed" ? "typed, not calculated" : id === "quoted" ? "in quotes: not calculated" : undefined,
                  action: (
                    <span className="py-row-tools">
                      <button type="button" className="py-tool" aria-label={`Move line ${index + 1} up`} onClick={() => move(index)} disabled={index === 0}>
                        ↑
                      </button>
                      <button type="button" className="py-tool" aria-label={`Remove line ${index + 1}`} onClick={() => setProgram((current) => current.filter((_, i) => i !== index))}>
                        ✕
                      </button>
                    </span>
                  ),
                };
              })}
            />
          </div>
          <div className="py-pair">
            <div data-proof="out">
              <TicketOutput lines={shownOut} expected={expected} />
            </div>
            <figure className="py-ticket" data-proof="expected">
              <figcaption>Expected ticket</figcaption>
              <pre>{expected.join("\n")}</pre>
            </figure>
          </div>
          <StepPlayer steps={r.steps} caption={caption} label="Print the ticket step by step" />
          {exact && calculated ? (
            <p className="board-ok" role="status">
              ✓ The output matches exactly. Python worked out {tickets} × {PRICE} = {tickets * PRICE}.
            </p>
          ) : exact ? (
            <p className="board-miss" role="status">
              The output matches, but 450 is typed, not calculated. Change the tickets and it no longer matches.
            </p>
          ) : (
            <p className="panel-note" role="status">
              {matching} of {expected.length} lines match{fullOut.length > expected.length ? `; ${fullOut.length - expected.length} extra` : ""}.
            </p>
          )}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyintro"
        conceptId="py-format"
        revealed={revealed}
        items={[
          {
            kind: "spot",
            prompt: "Which line calculates the fare?",
            parts: TICKET_ORDER.map((id) => ticketCode(id, 3)),
            targets: [4],
            explain: 'print("Total Fare:", 3 * 150): the calculation 3 * 150 is written without quotes, so Python works it out.',
          },
          {
            kind: "choice",
            prompt: 'What does print("Total Fare:", 3 * 150) display?',
            options: ["Total Fare: 450", "Total Fare:450", "Total Fare: 3 * 150"],
            answer: 0,
            explain: "The calculation is worked out first, and the comma prints both with one space between them.",
            hint: "The calculation has no quotes, and the comma adds one space.",
            proof: '[data-proof="expected"]',
          },
          {
            kind: "choice",
            prompt: "How many print() statements does the 5-line ticket need?",
            context: "The bus ticket has 5 lines: CITY BUS TICKET / From: Hyderabad / To: Warangal / Tickets: 3 / Total Fare: 450.",
            options: ["5, one for each line", "1 for the whole ticket"],
            answer: 0,
            explain: "Each print() starts a new line, so we need one statement for each line of the ticket.",
            hint: "Each print() starts a new line. Count the lines on the ticket.",
            proof: '[data-proof="expected"]',
          },
        ]}
      />
    </>
  );
}
