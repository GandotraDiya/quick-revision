import "../styles/py-pystrings.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { More, PracticeDock, PredictHint, type PredictSpec } from "./genaiPractice";
import { OpArt, type Tile, type VarType } from "./pyvarsArt";
import { CodeEditor, CodeView, ExprLine, PyConsole, TypeBadge, evalExpr, exprSteps, fmt, outputs, repr, runProgram, viewOf, type Run } from "./pyEngine";
import { StepPlayer, useStepPlayer, type StepState } from "./shared/StepPlayer";
import { useCodeRun } from "./shared/CodeRunner";
import { TryOwn } from "./shared/TryOwn";
import { VarBoxes } from "./shared/VarBoxes";
import { Picture } from "./shared/Picture";

/* ------------------------------------------------------------------ helpers */

/** A finished run that printed `outs` (and stopped with `error`, if given). */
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

const firstError = (run: Run) => {
  const line = run.lines.find((item) => item.kind === "err");
  return line && line.kind === "err" ? { text: line.text, line: line.line } : undefined;
};

const short = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/* -------------------------------------------------------------- 1. String type */

const TEXTS = ["Hello World!", "some@example.com", "1234"];
type Quote = "double" | "single" | "none";

const TYPE_PREDICT: PredictSpec = {
  question: 'Is "1234" (in quotes) a string or a number?',
  options: ["A string (str)", "A number (int)"],
  answer: 0,
  explain: 'Even "1234" is a string, because it is inside quotes.',
};

/** A string is like beads on a thread: the quotes are the clasps holding the characters together. */
function BeadsPic({ chars, quote }: { chars: string[]; quote: string }) {
  const shown = chars.slice(0, 7);
  const first = 160 - ((shown.length - 1) * 34) / 2;
  return (
    <Picture
      className="pystr-pic"
      viewBox="0 0 320 84"
      label={quote ? `Beads on a thread: ${chars.length} characters held between two quote clasps.` : "Loose beads with no thread: without quotes it is not a string."}
      caption={quote ? "Like beads on a thread: the quotes are the clasps that hold the characters together." : "No quotes, no thread: the characters are not held together as text."}
    >
      {quote ? <path d="M30 40 Q160 64 290 40" className="pic-line pystr-thread" /> : null}
      {quote ? (
        <>
          <circle cx={24} cy={40} r={14} className="pic-main" />
          <text x={24} y={46} textAnchor="middle" className="pic-mono">
            {quote}
          </text>
          <circle cx={296} cy={40} r={14} className="pic-main" />
          <text x={296} y={46} textAnchor="middle" className="pic-mono">
            {quote}
          </text>
        </>
      ) : null}
      {shown.map((char, index) => {
        const x = first + index * 34;
        const y = quote ? 40 + 12 * Math.sin((Math.PI * (x - 30)) / 260) : 30 + (index % 2) * 22;
        return (
          <g key={`${index}-${char}`} className="pystr-bead" style={{ animationDelay: `${index * 50}ms` }}>
            <circle cx={x} cy={y} r={13} className={char === " " ? "pic-look" : "pic-alt"} />
            <text x={x} y={y + 5} textAnchor="middle" className="pic-mono">
              {char === " " ? "␣" : char}
            </text>
          </g>
        );
      })}
      {chars.length > shown.length ? (
        <text x={160} y={80} textAnchor="middle" className="pic-text-sm">
          +{chars.length - shown.length} more
        </text>
      ) : null}
    </Picture>
  );
}

function checkText(q: string) {
  return (text: string) => {
    if (!text) return "Type at least one character.";
    if (text.includes("\\")) return "Leave out the backslash \\ here.";
    if (q && text.includes(q)) return `Your text has ${q} inside. Switch to the other quotes first.`;
    return null;
  };
}

export function StringTypeDemo() {
  const [text, setText] = useState(TEXTS[0]);
  const [quote, setQuote] = useState<Quote>("double");
  const [tried, setTried] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const q = quote === "double" ? '"' : quote === "single" ? "'" : "";
  const clean = q ? text.split(q).join("") : text;
  const literal = `${q}${clean}${q}`;
  const source = `text = ${literal}\nprint(text)\nprint(type(text))`;
  const run = runProgram(source);
  const value = run.env.text;
  const outs = outputs(run);
  const error = firstError(run);
  const chars = [...clean];
  const note = (key: string) => setTried((current) => new Set(current).add(key));

  type SStep = { caption: string; line: number; outs: number; err?: boolean };
  const list: SStep[] = q
    ? [
        { caption: `Step 1: Python finds the opening quote ${q} → a string starts here.`, line: 1, outs: 0 },
        { caption: `Step 2: It collects every character up to the closing quote: ${chars.length} characters (letters, digits, symbols and spaces all count).`, line: 1, outs: 0 },
        { caption: `Step 3: The closing quote ${q} ends the string. text now holds a str.`, line: 1, outs: 0 },
        { caption: "Step 4: print(text) shows the characters without the quotes.", line: 2, outs: 1 },
        { caption: "Step 5: type(text) gives <class 'str'>.", line: 3, outs: 2 },
      ]
    : value
      ? [
          { caption: `Step 1: No quotes, so Python reads ${clean} as a number, not as text.`, line: 1, outs: 0 },
          { caption: `Step 2: text holds the number ${fmt(value)}: an ${value.t}, not a str.`, line: 1, outs: 0 },
          { caption: `Step 3: print(text) shows ${fmt(value)}.`, line: 2, outs: 1 },
          { caption: `Step 4: type(text) gives <class '${value.t}'>.`, line: 3, outs: 2 },
        ]
      : [
          { caption: `Step 1: No quotes, so Python tries to read ${clean} as code, not as text.`, line: 1, outs: 0 },
          { caption: `Step 2: It is not a number or a known name → ${error?.text ?? "error"}. The program stops.`, line: 1, outs: 0, err: true },
        ];
  const steps = useStepPlayer(list.length, "last");
  const i = steps.index;
  const cur = list[i];
  useAutoPlay(steps, source);

  const showChars = q ? i >= 1 : true;
  const closed = q ? i >= 2 : i >= 1;
  const badge = q ? (i >= 2 ? "str" : null) : value ? (i >= 1 ? value.t : null) : i >= 1 ? "error" : null;

  return (
    <>
      <DemoFrame
        title="Quotes make a string"
        caption="Step through how Python reads your text: the quotes open and close a str, character by character. Try 1234, then remove the quotes."
        controls={
          <>
            <TryOwn
              label="Try your own text"
              value={text}
              onValue={(value) => {
                setText(value);
                note(TEXTS.includes(value) ? value : "typed");
              }}
              check={checkText(q)}
              maxLength={24}
              examples={TEXTS.map((value) => ({ value }))}
            />
            <Segmented
              label="Quotes"
              value={quote}
              onChange={(value) => {
                setQuote(value);
                note(`q-${value}`);
              }}
              options={[
                { value: "double", label: '" "' },
                { value: "single", label: "' '" },
                { value: "none", label: "No quotes" },
              ]}
            />
            <PredictHint spec={TYPE_PREDICT} guess={guess} onGuess={setGuess} revealed={tried.has("1234")} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={viewOf(source, { [cur.line]: cur.err ? "bad" : "run" })} />
            <PyConsole run={runOf(outs.slice(0, cur.outs), cur.err ? error : undefined)} empty="print() runs in a later step." />
          </div>
        }
      >
        <div className="pystr pystr-stack">
          <div className="pystr-strbox" data-proof="box" aria-label={value ? `${literal} is a ${value.t}` : `${literal} gives an error`}>
            {q ? <span className="pystr-quote is-open">{q}</span> : null}
            <span className="pystr-chars">
              {showChars
                ? chars.slice(0, 24).map((char, index) => (
                    <span key={`${index}-${char}-${quote}`} className={char === " " ? "pystr-char is-space" : "pystr-char"} style={{ animationDelay: `${index * 40}ms` }}>
                      {char === " " ? "␣" : char}
                    </span>
                  ))
                : <span className="pystr-wait">…</span>}
            </span>
            {q && closed ? <span className="pystr-quote is-close">{q}</span> : null}
            {badge ? <TypeBadge type={badge} /> : null}
          </div>
          <p className="panel-note py-center">
            {value?.t === "str" ? `A stream of ${chars.length} characters inside quotes.` : value ? `Without quotes, ${clean} is a number: ${value.t}.` : "Without quotes, this is not valid Python."}
          </p>
          <StepPlayer steps={steps} caption={cur.caption} label="How Python reads the text" />
          <BeadsPic chars={chars} quote={q} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pystrings"
        conceptId="py-st-type"
        revealed={tried.size >= 2 || steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "Which of these is a valid string?",
            options: ["'Hello World!'", "Hello World!"],
            answer: 0,
            explain: "A string is enclosed within single quotes ' ' or double quotes \" \".",
            hint: "A string needs something at both ends. Try No quotes and watch the badge.",
            proof: '[data-proof="box"]',
          },
          {
            kind: "choice",
            prompt: 'What is the data type of "1234"?',
            options: ["str", "int"],
            answer: 0,
            explain: 'Even "1234" is a string, because it is inside quotes.',
            hint: "Look at the quotes, not at the digits. Try 1234 and read the type badge.",
            proof: '[data-proof="box"]',
          },
          {
            kind: "choice",
            prompt: "What can a string contain?",
            options: ["Capital and small letters, digits, special characters and spaces", "Only letters"],
            answer: 0,
            explain: "It can contain capital letters, small letters, digits, special characters and spaces.",
            hint: "Try some@example.com: which characters went into the box?",
            proof: '[data-proof="box"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------ 2. Concatenation */

const FIXED_PIECES = ["Good", " ", "Morning"];
const OWN_EXAMPLES = [
  { value: "!", label: "!" },
  { value: " everyone", label: "␣everyone" },
  { value: "?", label: "?" },
];

const CONCAT_PREDICT: PredictSpec = {
  question: 'You remove the " " piece. What prints?',
  context: 'The program is print("Good" + " " + "Morning").',
  options: ["Good Morning", "GoodMorning"],
  answer: 1,
  explain: 'Without " " the program is print("Good" + "Morning"). No space is added automatically; a space must be included inside the quotes if needed.',
};

const checkPiece = (text: string) => {
  if (!text) return "Type at least one character.";
  if (/["\\]/.test(text)) return 'Leave out " and \\ here: the quotes are added for you.';
  return null;
};

/** Strings are like train carriages: + couples them, and no gap appears unless you add a space carriage. */
function TrainPic({ pieces, coupled }: { pieces: string[]; coupled: number }) {
  const n = Math.max(1, pieces.length);
  const width = Math.min(84, (300 - (n - 1) * 8) / n);
  const total = n * width + (n - 1) * 8;
  const start = (320 - total) / 2;
  return (
    <Picture
      className="pystr-pic"
      viewBox="0 0 320 84"
      label={`Train of ${pieces.length} carriages, one for each string piece. + couples them.`}
      caption="Like train carriages: + couples the pieces. A gap only appears if you add a space carriage."
    >
      <line x1={8} x2={312} y1={66} y2={66} className="pic-line" />
      {pieces.length === 0 ? (
        <text x={160} y={44} textAnchor="middle" className="pic-text-sm">
          (no carriages)
        </text>
      ) : null}
      {pieces.map((piece, index) => {
        const x = start + index * (width + 8);
        const space = piece.trim() === "";
        return (
          <g key={`${index}-${piece}`} className={index <= coupled ? "pystr-car is-on" : "pystr-car"}>
            {index > 0 ? <rect x={x - 8} y={40} width={8} height={4} className={index <= coupled ? "pic-look" : "pic-fill"} /> : null}
            <rect x={x} y={20} width={width} height={38} rx={6} className={space ? "pic-look" : "pic-main"} />
            <text x={x + width / 2} y={45} textAnchor="middle" className="pic-mono">
              {space ? "␣" : short(piece, Math.max(2, Math.floor((width - 8) / 9.5)))}
            </text>
            <circle cx={x + 12} cy={62} r={5} className="pic-fill" />
            <circle cx={x + width - 12} cy={62} r={5} className="pic-fill" />
          </g>
        );
      })}
    </Picture>
  );
}

export function ConcatDemo() {
  const [own, setOwn] = useState("!");
  const [on, setOn] = useState<boolean[]>([true, true, true, false]);
  const [guess, setGuess] = useState<number | null>(null);
  const pieces = [...FIXED_PIECES, own];
  const used = pieces.filter((_, index) => on[index]);
  const expr = used.map((piece) => `"${piece}"`).join(" + ");
  const source = used.length ? `print(${expr})` : "print()";
  const run = runProgram(source);
  const out = outputs(run)[0] ?? "";
  const changed = on.some((value, index) => value !== [true, true, true, false][index]) || own !== "!";
  const toggle = (index: number) => setOn((current) => current.map((value, i) => (i === index ? !value : value)));

  const calc = useMemo(() => (used.length ? exprSteps(expr) : []), [expr, used.length]);
  const list = [
    ...calc.map((s, k) => {
      if (k === 0) {
        const hl = s.segs.find((seg) => seg.tone === "hl")?.text;
        return hl ? `Step 1: Python joins from left to right. First: ${hl}.` : `Step 1: Only one piece: ${expr}. Nothing to join.`;
      }
      return `Step ${k + 1}: ${s.note} → + joins exactly what is inside the quotes.`;
    }),
    `Step ${calc.length + 1}: print() shows ${out ? out : "an empty line"}${out.includes(" ") ? "" : " (no space anywhere)"}.`,
  ];
  const steps = useStepPlayer(list.length, "last");
  const i = steps.index;
  const printed = i === list.length - 1;
  useAutoPlay(steps, source);

  return (
    <>
      <DemoFrame
        title="Snap the pieces together"
        caption='Tap a piece to take it out or put it back, then step through. + joins exactly what is inside the quotes. Remove the " " piece and the space is gone.'
        controls={
          <>
            <div className="field">
              <span className="field-label">Pieces</span>
              <div className="segmented">
                {pieces.map((piece, index) => (
                  <button key={index} type="button" aria-pressed={on[index]} onClick={() => toggle(index)}>
                    {piece === " " ? '" " (space)' : `"${piece}"`}
                  </button>
                ))}
              </div>
            </div>
            <TryOwn
              label="Try your own last piece"
              value={own}
              onValue={(value) => {
                setOwn(value);
                setOn((current) => [current[0], current[1], current[2], true]);
              }}
              check={checkPiece}
              maxLength={10}
              examples={OWN_EXAMPLES}
              hint="A space only appears if you type it."
            />
            <Readout>{`${used.length} ${used.length === 1 ? "piece" : "pieces"} joined\n${out.length} characters`}</Readout>
            <PredictHint spec={CONCAT_PREDICT} guess={guess} onGuess={setGuess} revealed={!on[1]} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={viewOf(source, { 1: printed ? "ok" : "run" })} />
            <PyConsole run={runOf(printed ? [out] : [])} empty="print() runs in the last step." />
          </div>
        }
      >
        <div className="pystr pystr-stack">
          <TrainPic pieces={used} coupled={printed ? used.length : i} />
          {calc.length ? (
            <figure className="code pystr-exprbox" data-proof="expr">
              <figcaption>Python works out</figcaption>
              <ExprLine step={calc[Math.min(i, calc.length - 1)]} />
            </figure>
          ) : (
            <p className="panel-note py-center" data-proof="expr">
              No pieces: print() shows an empty line.
            </p>
          )}
          <p key={printed ? out : "wait"} className="pystr-joined" data-proof="joined" aria-label={`Result: ${out}`}>
            {printed
              ? [...out].map((char, index) => (
                  <span key={index} className={char === " " ? "is-space" : undefined} style={{ animationDelay: `${index * 30}ms` }}>
                    {char === " " ? "␣" : char}
                  </span>
                ))
              : null}
            {printed && !out ? <span className="py-dim-ink">(empty string)</span> : null}
            {!printed ? <span className="py-dim-ink">The result appears in the last step.</span> : null}
          </p>
          <StepPlayer steps={steps} caption={list[i]} label="Join the pieces step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pystrings"
        conceptId="py-st-concat"
        revealed={changed || steps.moved}
        items={[
          {
            kind: "choice",
            prompt: 'What does print("Good" + "Morning") display?',
            options: ["GoodMorning", "Good Morning"],
            answer: 0,
            explain: "No space is added automatically.",
            hint: 'Is there a space inside any of the quotes? Take out the " " piece and look.',
            proof: '[data-proof="joined"]',
          },
          {
            kind: "choice",
            prompt: "What is string concatenation?",
            options: ["Joining two or more strings into one string using +", "Repeating a string with *"],
            answer: 0,
            explain: "Concatenation means joining two or more strings into one string using the + operator.",
            hint: "Which operator couples the carriages together here?",
            proof: '[data-proof="expr"]',
          },
          {
            kind: "choice",
            prompt: "Where must a needed space go?",
            options: ["Inside the quotes", "Python adds it automatically"],
            answer: 0,
            explain: "A space must be included inside the quotes if needed.",
            hint: 'The space in the result comes from one piece: " ".',
            proof: '[data-proof="joined"]',
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------- 3. str with int: TypeError */

const AGE_START = 'print("Age:" + 18)';

const STRINT_PREDICT: PredictSpec = {
  question: 'What happens when you run print("Age:" + 18)?',
  options: ["It prints the age", "TypeError"],
  answer: 1,
  explain: 'Python stops with TypeError: can only concatenate str (not "int") to str.',
};

function tileFor(code: string): Tile {
  const { value } = evalExpr(code);
  const type = (value?.t ?? "str") as VarType;
  return { text: value ? repr(value) : code, type: ["str", "int", "float", "bool"].includes(type) ? type : "str" };
}

/** A str plug does not fit an int socket; str() is the adapter that makes them fit. */
function PlugPic({ state }: { state: "error" | "fixed" | "wait" }) {
  return (
    <Picture
      className="pystr-pic"
      viewBox="0 0 320 96"
      label={state === "fixed" ? "With the str() adapter, the plug fits." : state === "error" ? "A str plug does not fit an int socket." : "A str plug and an int socket."}
      caption="Like a plug and a socket of different shapes: str() is the adapter that makes them fit."
    >
      {/* plug (str) */}
      <rect x={14} y={26} width={70} height={40} rx={8} className="pic-main" />
      <text x={49} y={52} textAnchor="middle" className="pic-mono">
        str
      </text>
      <rect x={84} y={34} width={18} height={6} className="pic-main" />
      <rect x={84} y={52} width={18} height={6} className="pic-main" />
      {/* adapter */}
      {state === "fixed" ? (
        <g className="pystr-pop">
          <rect x={112} y={22} width={84} height={48} rx={8} className="pic-ok" />
          <text x={154} y={52} textAnchor="middle" className="pic-mono">
            str()
          </text>
        </g>
      ) : null}
      {/* socket (int) */}
      <g className={state === "error" ? "pystr-shake" : undefined}>
        <rect x={214} y={20} width={92} height={52} rx={10} className={state === "error" ? "pic-bad" : state === "fixed" ? "pic-main" : "pic-alt"} />
        <circle cx={240} cy={46} r={6} className="pic-fill" />
        <circle cx={280} cy={46} r={6} className="pic-fill" />
        <text x={260} y={88} textAnchor="middle" className="pic-text-sm">
          {state === "fixed" ? '"18" is a str now' : "18 is an int"}
        </text>
      </g>
      {state === "error" ? (
        <text x={160} y={54} textAnchor="middle" className="pic-text pystr-bad-text">
          ✕ no fit
        </text>
      ) : null}
      {state === "fixed" ? (
        <text x={154} y={88} textAnchor="middle" className="pic-text-sm">
          ✓ fits
        </text>
      ) : null}
    </Picture>
  );
}

const checkAge = (text: string) => (/^\d{1,3}$/.test(text) ? null : "Type a whole number with up to 3 digits, for example 18.");

export function StrIntDemo() {
  const [source, setSource] = useState(AGE_START);
  const [guess, setGuess] = useState<number | null>(null);
  const run = runProgram(source);
  const match = /^print\((.+?)\s*\+\s*(.+)\)$/.exec(source.trim());
  const left = match ? tileFor(match[1]) : { text: "?", type: "str" as VarType };
  const right = match ? tileFor(match[2]) : { text: "?", type: "str" as VarType };
  const out = outputs(run)[0];
  const error = firstError(run);
  const fixed = source !== AGE_START;
  const usesStr = /\+\s*str\(/.test(source);
  const age = /(\d{1,3})\)*\s*\)?$/.exec(source.trim())?.[1] ?? "18";
  const rightCode = match?.[2].trim() ?? "";
  const inner = /^str\((.*)\)$/.exec(rightCode)?.[1];

  const list: string[] = match
    ? [
        `Step 1: Python looks at the left value: ${left.text} is a ${left.type}.`,
        inner != null ? `Step 2: str(${inner}) turns the number ${inner} into the string "${inner}".` : `Step 2: The right value ${right.text} is ${right.type === "int" ? "an" : "a"} ${right.type}.`,
        error ? `Step 3: Python checks the two types: ${left.type} + ${right.type}. + can only join a string with another string.` : `Step 3: Python checks the two types: both are str, so + can join them.`,
        error ? `Step 4: ${error.text}. The program stops.` : `Step 4: + joins them into "${out}". No space is added.`,
        ...(error ? [] : [`Step 5: print() shows ${out}.`]),
      ]
    : [error ? `Step 1: The program stops → ${error.text}` : `Step 1: The program prints ${outputs(run).join(", ") || "nothing"}.`];
  const steps = useStepPlayer(list.length, "last");
  const i = steps.index;
  const ended = i >= list.length - 1;
  useAutoPlay(steps, source);

  return (
    <>
      <DemoFrame
        title="A string and a number cannot be joined"
        caption='Step through print("Age:" + 18) and read the red TypeError. Then fix it with str(). You can also type your own age or edit the code.'
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setSource(`print("Age:" + str(${age}))`)} disabled={usesStr}>
              Fix with str()
            </button>
            <button type="button" className="button button-small ai-run" onClick={() => setSource(`print("Age: " + str(${age}))`)}>
              Also add a space inside the quotes
            </button>
            <button type="button" className="button button-small ai-run" onClick={() => setSource(`print("Age:" + ${age})`)} disabled={source === `print("Age:" + ${age})`}>
              Back to the error
            </button>
            <TryOwn
              label="Try your own age"
              value={age}
              onValue={(value) => setSource(usesStr ? source.replace(/str\(\d{1,3}\)/, `str(${value})`) : `print("Age:" + ${value})`)}
              check={checkAge}
              inputMode="numeric"
              maxLength={3}
              examples={["18", "21", "5"].map((value) => ({ value }))}
            />
            <PredictHint spec={STRINT_PREDICT} guess={guess} onGuess={setGuess} revealed={fixed} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeEditor value={source} onChange={setSource} />
            <div data-proof="out">
              <PyConsole run={ended ? run : runOf([])} empty="Runs in the last step." />
            </div>
          </div>
        }
      >
        <div className="pystr pystr-stack">
          <div data-proof="tiles">
            <OpArt left={left} right={right} mode={error ? "error" : "join"} result={out != null ? { text: out, type: "str" } : null} stage={match ? Math.min(i, 3) : 3} />
          </div>
          <StepPlayer steps={steps} caption={list[i]} label="What + does, step by step" />
          <PlugPic state={!match || i < 2 ? "wait" : error ? "error" : "fixed"} />
          <AgeTip age={age} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pystrings"
        conceptId="py-st-strint"
        revealed={fixed || steps.moved}
        items={[
          {
            kind: "choice",
            prompt: 'Which function fixes print("Age:" + 18)?',
            options: ["str()", "int()", "type()"],
            answer: 0,
            explain: 'Convert the number with str(): print("Age:" + str(18)).',
            hint: "The number must become the same type as the text. Which function makes a string?",
            proof: '[data-proof="tiles"]',
          },
          {
            kind: "choice",
            prompt: "Why does the error happen?",
            options: ["+ can join a string with another string, but not a string with an integer", "18 is too big"],
            answer: 0,
            explain: "+ can join a string with another string, but not a string with an integer.",
            hint: "Read the two type tags under the tiles.",
            proof: '[data-proof="tiles"]',
          },
          {
            kind: "choice",
            prompt: "What does str(18) give?",
            options: ['"18", a string', "18, an integer"],
            answer: 0,
            explain: "str() converts the number into a string.",
            hint: "Press Fix with str() and read the type tag of the right tile.",
            proof: '[data-proof="tiles"]',
          },
        ]}
      />
    </>
  );
}

/** Why "Age:" + "18" has no space. */
function AgeTip({ age }: { age: string }) {
  return (
    <More label="Why is there no space?">
      <p className="panel-note">
        str({age}) gives "{age}". "Age:" + "{age}" gives Age:{age} with no space, because + joins exactly what is inside the quotes. Write "Age: " with a space to get Age: {age}.
      </p>
    </More>
  );
}

/* -------------------------------------------------------------- 4. Repetition */

const repeatSource = (count: number, word: string) =>
  `word = input()              # user types ${word || "a word"}\nleft = "# " * ${count}\nright = " #" * ${count}\nresult = left + word + right\nprint(result)`;

const REPEAT_PREDICT: PredictSpec = {
  question: "The repeat count is 3 and the word is Code. What prints?",
  context: 'Program: left = "# " * count, right = " #" * count, then print(left + word + right).',
  options: ["# # # Code # # #", "### Code ###", "# Code #"],
  answer: 0,
  explain: '"# " * 3 gives "# # # " and " #" * 3 gives " # # #".',
};

const checkWord = (text: string) => {
  if (!text.trim()) return "Type a word for input().";
  if (text.length > 12) return "Keep it to 12 characters.";
  return null;
};

/** A rubber stamp: * stamps the same piece again and again. */
function StampPic({ count }: { count: number }) {
  return (
    <Picture className="pystr-pic" viewBox="0 0 320 84" label={`A rubber stamp printing # ${count} times.`} caption={`Like a rubber stamp: "# " * ${count} stamps the same piece ${count} times.`}>
      <g key={count} className="pystr-stamp">
        <rect x={20} y={8} width={28} height={26} rx={5} className="pic-alt" />
        <rect x={10} y={34} width={48} height={14} rx={3} className="pic-alt" />
      </g>
      <rect x={70} y={44} width={240} height={32} rx={4} className="pic-fill" />
      {Array.from({ length: count }, (_, index) => (
        <g key={`${count}-${index}`} className="pystr-mark" style={{ animationDelay: `${200 + index * 160}ms` }}>
          <rect x={80 + index * 44} y={50} width={36} height={20} rx={4} className="pic-main" />
          <text x={98 + index * 44} y={66} textAnchor="middle" className="pic-mono">
            #
          </text>
        </g>
      ))}
    </Picture>
  );
}

export function RepeatDemo() {
  const [count, setCount] = useState(2);
  const [inputs, setInputs] = useState<string[]>(["Code"]);
  const [guess, setGuess] = useState<number | null>(null);
  const word = inputs[0] ?? "";
  const source = repeatSource(count, word);
  const r = useCodeRun(source, inputs, "last");
  const i = r.steps.index;
  useAutoPlay(r.steps, `${count}|${word}`);

  return (
    <>
      <DemoFrame
        title="Repeat with *, join with +"
        caption="Step through the program: * repeats the # pieces, + joins them around the word. Move the slider or type your own word."
        controls={
          <>
            <Slider label="Repeat count" value={count} min={1} max={5} onChange={setCount} />
            <TryOwn label="Try your own word for input()" value={word} onValue={(value) => setInputs([value])} check={checkWord} maxLength={12} examples={["Code", "Python"].map((value) => ({ value }))} />
            <Readout>{`"# " * ${count} → "${"# ".repeat(count)}"\n" #" * ${count} → "${" #".repeat(count)}"`}</Readout>
            <PredictHint spec={REPEAT_PREDICT} guess={guess} onGuess={setGuess} revealed={count === 3} />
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
        <div className="pystr pystr-stack">
          <div className="pystr-repeat" data-proof="pattern" aria-label={`Pattern: ${"# ".repeat(count)}${word}${" #".repeat(count)}`}>
            {i >= 1
              ? Array.from({ length: count }, (_, index) => (
                  <span key={`l${index}-${count}`} className={i === 1 ? "pystr-rep is-left is-now" : "pystr-rep is-left"} style={{ animationDelay: `${index * 90}ms` }}>
                    #␣
                  </span>
                ))
              : null}
            <span className={i >= 3 ? "pystr-rep is-word is-joined" : "pystr-rep is-word"}>{word || "?"}</span>
            {i >= 2
              ? Array.from({ length: count }, (_, index) => (
                  <span key={`r${index}-${count}`} className={i === 2 ? "pystr-rep is-right is-now" : "pystr-rep is-right"} style={{ animationDelay: `${index * 90}ms` }}>
                    ␣#
                  </span>
                ))
              : null}
          </div>
          <VarBoxes items={r.vars} />
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
          <StampPic count={count} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pystrings"
        conceptId="py-st-repeat"
        revealed={count !== 2 || word !== "Code" || r.steps.moved}
        items={[
          {
            kind: "choice",
            prompt: 'What does "#" * 3 give?',
            options: ["###", "#3", "TypeError"],
            answer: 0,
            explain: "* between a string and an integer repeats the string that many times.",
            hint: "* with a string and a whole number stamps the string again and again.",
            proof: '[data-proof="pattern"]',
          },
          {
            kind: "choice",
            prompt: "The user types Python. What does this program print?",
            context: 'Program: word = input(). left = "# " * 2. right = " #" * 2. print(left + word + right).',
            options: ["# # Python # #", "## Python ##"],
            answer: 0,
            explain: 'left is "# # " and right is " # #", so left + "Python" + right gives # # Python # #.',
            hint: "Each piece is a # with a space. Type Python as your word and look at the Output.",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "What is string * integer called?",
            options: ["String repetition", "String concatenation"],
            answer: 0,
            explain: "This is called string repetition.",
            hint: "Is it joining two different strings, or one string many times?",
            proof: '[data-proof="pattern"]',
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------- 5. + and * by data type */

type Card = { op: "+" | "*"; leftStr: boolean; rightStr: boolean };
const CARDS_START: Card[] = [
  { op: "+", leftStr: false, rightStr: false },
  { op: "+", leftStr: true, rightStr: true },
  { op: "*", leftStr: false, rightStr: false },
  { op: "*", leftStr: true, rightStr: false },
];
const cardExpr = (card: Card) => `${card.leftStr ? '"3"' : "3"} ${card.op} ${card.rightStr ? '"4"' : "4"}`;

function verbOf(op: string, leftStr: boolean, rightStr: boolean, error: string | null) {
  if (error) return "stops";
  if (op === "+") return leftStr ? "joins" : "adds";
  return leftStr || rightStr ? "repeats" : "multiplies";
}

const OPS_PREDICT: PredictSpec = {
  question: 'What does "3" * 4 give?',
  options: ["12", "3333", "TypeError"],
  answer: 1,
  explain: 'A string and an integer with *: Python repeats "3" four times.',
};

const OPERAND = String.raw`(?:"[^"\\]{0,6}"|'[^'\\]{0,6}'|\d{1,4})`;
const OWN_EXPR = new RegExp(String.raw`^\s*(${OPERAND})\s*([+*])\s*(${OPERAND})\s*$`);

function checkCard(text: string) {
  const m = OWN_EXPR.exec(text);
  if (!m) return 'Use two values and + or *, for example "3" * 4.';
  const { value } = evalExpr(text);
  if (value?.t === "str" && value.v.length > 30) return "That repeats too many times for this screen. Use a smaller number.";
  return null;
}

/** Numbers are coins (add, multiply); strings are letter cards (join, copy). */
function OpsPic({ left, right, op, result, error }: { left: string; right: string; op: string; result: string; error: boolean }) {
  const isStr = (text: string) => /^["']/.test(text);
  const shape = (text: string, x: number) =>
    isStr(text) ? (
      <g>
        <rect x={x - 26} y={18} width={52} height={36} rx={6} className="pic-main" />
        <text x={x} y={42} textAnchor="middle" className="pic-mono">
          {short(text, 5)}
        </text>
      </g>
    ) : (
      <g>
        <circle cx={x} cy={36} r={20} className="pic-alt" />
        <text x={x} y={42} textAnchor="middle" className="pic-mono">
          {short(text, 4)}
        </text>
      </g>
    );
  return (
    <Picture
      className="pystr-pic"
      viewBox="0 0 320 96"
      label={error ? `${left} ${op} ${right} does not work.` : `${left} ${op} ${right} gives ${result}.`}
      caption="Numbers are like coins: + adds, * multiplies. Strings are like letter cards: + joins, * makes copies."
    >
      {shape(left, 36)}
      <text x={84} y={42} textAnchor="middle" className="pic-text">
        {op}
      </text>
      {shape(right, 132)}
      <text x={178} y={42} textAnchor="middle" className="pic-text">
        →
      </text>
      <g key={`${left}${op}${right}`} className={error ? "pystr-shake" : "pystr-pop"}>
        <rect x={198} y={16} width={112} height={40} rx={8} className={error ? "pic-bad" : "pic-ok"} />
        <text x={254} y={42} textAnchor="middle" className="pic-mono">
          {error ? "TypeError" : short(result, 10)}
        </text>
      </g>
      <text x={160} y={88} textAnchor="middle" className="pic-text-sm">
        {error ? "a str and an int cannot be joined with +" : `${isStr(left) || isStr(right) ? "string" : "numbers"}: ${verbOf(op, isStr(left), isStr(right), null)}`}
      </text>
    </Picture>
  );
}

export function OpsCardsDemo() {
  const [cards, setCards] = useState<Card[]>(CARDS_START);
  const [own, setOwn] = useState('"3" * 4');
  const [guess, setGuess] = useState<number | null>(null);
  const source = cards.map((card) => `print(${cardExpr(card)})`).join("\n");
  const r = useCodeRun(source, [], "last");
  const changed = cards.some((card, index) => JSON.stringify(card) !== JSON.stringify(CARDS_START[index]));
  const flip = (index: number, side: "leftStr" | "rightStr") => setCards((current) => current.map((card, i) => (i === index ? { ...card, [side]: !card[side] } : card)));
  const now = (r.line ?? 1) - 1;
  const stoppedAt = r.full.errorLine != null ? r.full.errorLine - 1 : null;
  useAutoPlay(r.steps, source);

  const curCard = cards[now];
  const curEval = evalExpr(cardExpr(curCard));
  const curVerb = verbOf(curCard.op, curCard.leftStr, curCard.rightStr, curEval.error);
  const caption = `Step ${r.steps.index + 1}: ${cardExpr(curCard)} → ${curCard.leftStr ? "str" : "int"}, ${curCard.rightStr ? "str" : "int"}, so Python ${curVerb}${curEval.error ? ` → ${curEval.error}. The program stops here.` : ` → ${fmt(curEval.value!)}.`}`;

  const ownMatch = OWN_EXPR.exec(own);
  const ownEval = evalExpr(own);
  const ownLeftStr = !!ownMatch && /^["']/.test(ownMatch[1]);
  const ownRightStr = !!ownMatch && /^["']/.test(ownMatch[3]);

  return (
    <>
      <DemoFrame
        title="Add or join, multiply or repeat"
        caption='Step through the four cards: the same + and * change what they do with the data type. Tap a value to switch it between a number and a string. Try making "3" + 4.'
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setCards((current) => current.map((card, i) => (i === 1 ? { ...card, rightStr: false } : card)))}>
              Try "3" + 4
            </button>
            <button type="button" className="button button-small ai-run" onClick={() => setCards(CARDS_START)} disabled={!changed}>
              Reset to A2
            </button>
            <TryOwn label="Try your own card" value={own} onValue={setOwn} check={checkCard} maxLength={20} examples={['"3" * 4', '"3" + 4', "3 + 4"].map((value) => ({ value }))} />
            {ownMatch ? (
              <p key={own} className={ownEval.error ? "pystr-own is-error" : "pystr-own"} role="status">
                <code>{own.trim()}</code> → {ownLeftStr ? "str" : "int"}, {ownRightStr ? "str" : "int"} · <b>{verbOf(ownMatch[2], ownLeftStr, ownRightStr, ownEval.error)}</b> → {ownEval.error ?? (ownEval.value ? repr(ownEval.value) : "")}
              </p>
            ) : null}
            <PredictHint spec={OPS_PREDICT} guess={guess} onGuess={setGuess} revealed={changed} />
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
        <div className="pystr pystr-stack">
          <ol className="pystr-cards" data-proof="cards">
            {cards.map((card, index) => {
              const { value, error } = evalExpr(cardExpr(card));
              const action = verbOf(card.op, card.leftStr, card.rightStr, error);
              const skipped = stoppedAt != null && index > stoppedAt;
              const cls = ["pystr-card", error ? "is-wrong" : "", index === now ? "is-now" : "", skipped ? "is-skip" : ""].filter(Boolean).join(" ");
              return (
                <li key={index} className={cls}>
                  <p className="py-opline">
                    <button type="button" className={card.leftStr ? "pystr-val is-str" : "pystr-val is-int"} onClick={() => flip(index, "leftStr")} aria-label={`Left value ${card.leftStr ? "string" : "number"}. Switch`}>
                      {card.leftStr ? '"3"' : "3"}
                    </button>
                    <b>{card.op}</b>
                    <button type="button" className={card.rightStr ? "pystr-val is-str" : "pystr-val is-int"} onClick={() => flip(index, "rightStr")} aria-label={`Right value ${card.rightStr ? "string" : "number"}. Switch`}>
                      {card.rightStr ? '"4"' : "4"}
                    </button>
                  </p>
                  <p className={error ? "pystr-card-out is-error" : "pystr-card-out"}>
                    <span>→</span> {error ? "TypeError" : fmt(value!)}
                  </p>
                  <p className="pystr-card-note">
                    {card.leftStr ? "str" : "int"}, {card.rightStr ? "str" : "int"} · <b>{action}</b>
                    {skipped ? " · not run" : ""}
                  </p>
                </li>
              );
            })}
          </ol>
          <StepPlayer steps={r.steps} caption={caption} label="Run the cards one line at a time" />
          <OpsPic left={curCard.leftStr ? '"3"' : "3"} right={curCard.rightStr ? '"4"' : "4"} op={curCard.op} result={curEval.value ? repr(curEval.value) : ""} error={!!curEval.error} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pystrings"
        conceptId="py-st-ops"
        revealed={changed || r.steps.moved}
        items={[
          {
            kind: "choice",
            prompt: 'What does "3" + "4" give?',
            options: ["34", "7"],
            answer: 0,
            explain: "Both are strings, so Python joins them and gives 34.",
            hint: "Both values have quotes. Does + add or join strings?",
            proof: '[data-proof="cards"]',
          },
          {
            kind: "choice",
            prompt: 'What happens with "3" + 4?',
            options: ["TypeError", "7", "34"],
            answer: 0,
            explain: 'A string and an integer with + gives TypeError: can only concatenate str (not "int") to str.',
            hint: 'Press Try "3" + 4 and look at the red card.',
            proof: '[data-proof="cards"]',
          },
          {
            kind: "choice",
            prompt: "What does 3 * 4 give?",
            options: ["12", "3333"],
            answer: 0,
            explain: "Both are integers, so Python multiplies them and gives 12.",
            hint: "No quotes on either value, so these are numbers.",
            proof: '[data-proof="cards"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 6. Building strings */

const buildSource = ([first = "", last = "", roll = ""]: string[]) =>
  `first = input()     # user types ${first || "?"}\nlast = input()      # user types ${last || "?"}\nroll = input()      # user types ${roll || "?"}\nfull_name = first + " " + last\nemail = first + "." + last + "." + roll + "@joy.edu"\nprint("Name: " + full_name)\nprint("Email: " + email)`;
const BUILD_START = ["Ravi", "Kumar", "27"];

const BUILD_PREDICT: PredictSpec = {
  question: "Does Python add the dots and the @ between the pieces by itself?",
  context: 'Program: first = input(), last = input(), roll = input(). full_name = first + " " + last. email = first + "." + last + "." + roll + "@joy.edu".',
  options: ["Yes", "No, every space, dot and @ is written inside quotes"],
  answer: 1,
  explain: "Python does not add any space or symbol between the joined strings.",
};

const checkName = (text: string) => (/^[A-Za-z]{1,12}$/.test(text) ? null : "Use letters only (up to 12), no spaces.");
const checkRoll = (text: string) => (/^\d{1,4}$/.test(text) ? null : "Use digits only (up to 4).");

function Strip({ label, pieces, active, done }: { label: string; pieces: { text: string; lit?: boolean }[]; active: boolean; done: boolean }) {
  return (
    <div className={active ? "pystr-strip is-now" : done ? "pystr-strip" : "pystr-strip is-wait"}>
      <span className="py-label">{label}</span>
      <p className="pystr-pieces">
        {pieces.map((piece, index) => (
          <span key={`${index}-${piece.text}`} className="pystr-piece" style={{ animationDelay: active ? `${index * 110}ms` : undefined }}>
            {index > 0 ? <span className="py-plus">+</span> : null}
            <code className={piece.lit ? "pystr-lit" : undefined}>{piece.lit ? `"${piece.text}"` : piece.text || "?"}</code>
          </span>
        ))}
      </p>
    </div>
  );
}

/** An address label written piece by piece. */
function EnvelopePic({ email, done }: { email: string; done: boolean }) {
  return (
    <Picture className="pystr-pic" viewBox="0 0 320 100" label={done ? `An envelope addressed to ${email}.` : "An envelope waiting for its address."} caption="Like writing an address label: you write every dot and @ yourself.">
      <rect x={30} y={8} width={260} height={84} rx={6} className="pic-fill" />
      <path d="M30 12 L160 52 L290 12" className="pic-line" />
      <rect x={262} y={16} width={20} height={24} rx={2} className="pic-look" />
      <rect x={44} y={58} width={232} height={28} rx={4} className={done ? "pic-main" : "pic-fill"} />
      <text key={done ? email : "wait"} x={160} y={77} textAnchor="middle" className={done ? "pic-mono pystr-pop" : "pic-text-sm"}>
        {done ? short(email, 24) : "address…"}
      </text>
    </Picture>
  );
}

export function BuildDemo() {
  const [inputs, setInputs] = useState<string[]>(BUILD_START);
  const [guess, setGuess] = useState<number | null>(null);
  const source = buildSource(inputs);
  const r = useCodeRun(source, inputs, "last");
  const [first = "", last = "", roll = ""] = inputs;
  const changed = inputs.join("|") !== BUILD_START.join("|");
  const setAt = (index: number, value: string) => setInputs((current) => BUILD_START.map((fallback, i) => (i === index ? value : (current[i] ?? fallback))));
  const line = r.line ?? 0;
  const atEnd = r.steps.atEnd;
  const email = r.full.env.email ? fmt(r.full.env.email) : `${first}.${last}.${roll}@joy.edu`;
  useAutoPlay(r.steps, inputs.join("|"));

  return (
    <>
      <DemoFrame
        title="Build the name and the email"
        caption="Step through the program: the three inputs fly into their lockers, then + joins them. The highlighted pieces are written inside quotes. Type your own name."
        controls={
          <>
            <TryOwn label="First name" value={inputs[0] ?? ""} onValue={(value) => setAt(0, value)} check={checkName} maxLength={12} examples={["Ravi", "Sita"].map((value) => ({ value }))} />
            <TryOwn label="Last name" value={inputs[1] ?? ""} onValue={(value) => setAt(1, value)} check={checkName} maxLength={12} examples={["Kumar", "Rao"].map((value) => ({ value }))} />
            <TryOwn label="Roll number" value={inputs[2] ?? ""} onValue={(value) => setAt(2, value)} check={checkRoll} inputMode="numeric" maxLength={4} examples={["27", "5"].map((value) => ({ value }))} />
            <PredictHint spec={BUILD_PREDICT} guess={guess} onGuess={setGuess} revealed={changed} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={r.lines} />
            <PyConsole run={r.shown} inputs={inputs} onInputs={setInputs} />
          </div>
        }
      >
        <div className="pystr pystr-stack">
          <div data-proof="vars">
            <VarBoxes items={r.vars} />
          </div>
          <Strip label="full_name" active={line === 4} done={line > 4 || atEnd} pieces={[{ text: first }, { text: " ", lit: true }, { text: last }]} />
          <div data-proof="email">
            <Strip
              label="email"
              active={line === 5}
              done={line > 5 || atEnd}
              pieces={[{ text: first }, { text: ".", lit: true }, { text: last }, { text: ".", lit: true }, { text: roll }, { text: "@joy.edu", lit: true }]}
            />
          </div>
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
          <EnvelopePic email={email} done={line >= 5 || atEnd} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pystrings"
        conceptId="py-st-build"
        revealed={changed || r.steps.moved}
        items={[
          {
            kind: "spot",
            prompt: "Which piece adds the space in the full name?",
            context: 'Program: first = input(), last = input(), roll = input(). full_name = first + " " + last. email = first + "." + last + "." + roll + "@joy.edu".',
            parts: ["first", '" "', "last"],
            targets: [1],
            explain: 'The " " adds the space between the two names.',
          },
          {
            kind: "choice",
            prompt: "Why can roll be joined without str()?",
            context: 'Program: first = input(), last = input(), roll = input(). full_name = first + " " + last. email = first + "." + last + "." + roll + "@joy.edu".',
            options: ["input() already returns strings", "Numbers can always be joined"],
            answer: 0,
            explain: "Since input() already returns strings, the roll number can be joined directly without conversion.",
            hint: "Look at the type tag on the roll locker.",
            proof: '[data-proof="vars"]',
          },
          {
            kind: "choice",
            prompt: "Ravi, Kumar and 27 give which email?",
            context: 'Program: first = input(), last = input(), roll = input(). full_name = first + " " + last. email = first + "." + last + "." + roll + "@joy.edu".',
            options: ["Ravi.Kumar.27@joy.edu", "RaviKumar27@joy.edu"],
            answer: 0,
            explain: 'first + "." + last + "." + roll + "@joy.edu".',
            hint: "Count the quoted pieces between the names in the email strip.",
            proof: '[data-proof="email"]',
          },
        ]}
      />
    </>
  );
}

