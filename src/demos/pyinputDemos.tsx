import "../styles/py-pyinput.css";
import { useMemo, useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { CoinsPicture, CutPicture, JoinPicture, KeyboardPicture, MachinePicture, ParcelPicture, PuzzlePicture, ThermoPicture } from "./pyinputArt";
import { More, PracticeDock, PredictHint, type PredictSpec } from "./genaiPractice";
import {
  CodeEditor,
  CodeView,
  ExprLine,
  PyConsole,
  TypeBadge,
  evaluate,
  fmt,
  parseExpr,
  repr,
  runProgram,
  typeName,
  viewOf,
  type ExprStep,
  type Node,
  type PyValue,
  type Run,
  type Seg,
  type ViewLine,
} from "./pyEngine";
import { useCodeRun } from "./shared/CodeRunner";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";
import { VarBoxes, type VarItem } from "./shared/VarBoxes";

/* =============================================================================
 * Shared helpers. All code runs on the site's Python simulator (pyEngine).
 * ========================================================================== */

const EMPTY: Run = runProgram("");

/** "a str", "an int", "a float". */
const an = (type: string) => `${/^[aeiou]/.test(type) ? "an" : "a"} ${type}`;

/** Variables as lockers, strings with their quotes. */
function lockers(env: Record<string, PyValue>, names: string[], look?: string | null): VarItem[] {
  return names
    .filter((name) => env[name])
    .map((name) => ({ name, value: repr(env[name]), type: typeName(env[name]), tone: name === look ? ("look" as const) : undefined }));
}

/* ----- an expression worked out one part at a time, including int(), float(), str() and type() calls ----- */

const RANK: Record<string, number> = { "**": 1, "u-": 1.5, "*": 2, "/": 2, "//": 2, "%": 2, "+": 3, "-": 3, cmp: 4, not: 5, and: 6, or: 7 };
const isLit = (node: Node): boolean => node.kind === "lit" || (node.kind === "paren" && isLit(node.inner));

function kids(node: Node): Node[] {
  if (node.kind === "bin") return [node.left, node.right];
  if (node.kind === "cmp") return node.items;
  if (node.kind === "unary") return [node.arg];
  if (node.kind === "paren") return [node.inner];
  if (node.kind === "call") return node.args;
  return [];
}

function rankOf(node: Node) {
  if (node.kind === "name" || node.kind === "call") return 0;
  if (node.kind === "bin") return RANK[node.op] ?? 9;
  if (node.kind === "cmp") return RANK.cmp;
  if (node.kind === "unary") return node.op === "not" ? RANK.not : RANK["u-"];
  return 99;
}

function nextReady(root: Node, env: Record<string, PyValue>): Node | null {
  let best: Node | null = null;
  const walk = (node: Node) => {
    let ready = false;
    if (node.kind === "name") ready = node.name in env;
    else if (node.kind === "call") ready = node.name !== "input" && node.name !== "print" && node.args.every(isLit);
    else if (node.kind === "bin" || node.kind === "cmp" || node.kind === "unary") ready = kids(node).every(isLit);
    if (ready) {
      if (!best || rankOf(node) < rankOf(best)) best = node;
      return;
    }
    kids(node).forEach(walk);
  };
  walk(root);
  return best;
}

function render(node: Node, hl: number | null, fresh: number | null): Seg[] {
  if (node.id === hl) return [{ text: plain(node), tone: "hl" }];
  switch (node.kind) {
    case "lit":
      return [{ text: node.text, tone: node.id === fresh ? "fresh" : undefined }];
    case "name":
      return [{ text: node.name }];
    case "paren":
      return isLit(node.inner) ? render(node.inner, hl, fresh) : [{ text: "(" }, ...render(node.inner, hl, fresh), { text: ")" }];
    case "unary":
      return [{ text: node.op === "not" ? "not " : "-" }, ...render(node.arg, hl, fresh)];
    case "bin":
      return [...render(node.left, hl, fresh), { text: ` ${node.op} ` }, ...render(node.right, hl, fresh)];
    case "cmp":
      return node.items.flatMap((item, index) => [...(index ? [{ text: ` ${node.ops[index - 1]} ` }] : []), ...render(item, hl, fresh)]);
    case "call":
      return [{ text: `${node.name}(` }, ...node.args.flatMap((arg, index) => [...(index ? [{ text: ", " }] : []), ...render(arg, hl, fresh)]), { text: ")" }];
  }
}
const plain = (node: Node) => render(node, null, null).map((seg) => seg.text).join("");

function replaceNode(node: Node, target: number, next: Node): Node {
  if (node.id === target) return next;
  switch (node.kind) {
    case "bin":
      return { ...node, left: replaceNode(node.left, target, next), right: replaceNode(node.right, target, next) };
    case "cmp":
      return { ...node, items: node.items.map((item) => replaceNode(item, target, next)) };
    case "unary":
      return { ...node, arg: replaceNode(node.arg, target, next) };
    case "paren":
      return { ...node, inner: replaceNode(node.inner, target, next) };
    case "call":
      return { ...node, args: node.args.map((arg) => replaceNode(arg, target, next)) };
    default:
      return node;
  }
}

let litId = 900000;
const NO_IO = { read: () => "", write: () => undefined };

/** Every stage of an expression on its way to one value (or a Python error). Calls such as int("25") count as a step. */
export function reduceSteps(code: string, env: Record<string, PyValue> = {}): ExprStep[] {
  let root: Node;
  try {
    root = parseExpr(code);
  } catch (error) {
    return [{ segs: [{ text: code }], note: null, value: null, error: (error as Error).message }];
  }
  const steps: ExprStep[] = [];
  let fresh: number | null = null;
  let note: string | null = null;
  for (let guard = 0; guard < 30; guard += 1) {
    const ready = nextReady(root, env);
    if (!ready) {
      steps.push({ segs: render(root, null, fresh), note, value: isLit(root) ? valueOf(root) : null, error: null });
      return steps;
    }
    steps.push({ segs: render(root, ready.id, fresh), note, value: null, error: null });
    let value: PyValue;
    try {
      value = evaluate(ready, env, NO_IO);
    } catch (error) {
      steps.push({ segs: render(root, ready.id, null), note: null, value: null, error: (error as Error).message });
      return steps;
    }
    const lit: Node = { id: litId++, kind: "lit", value, text: repr(value) };
    note = ready.kind === "name" ? `${ready.name} is ${repr(value)}` : `${plain(ready)} = ${repr(value)}`;
    fresh = lit.id;
    root = replaceNode(root, ready.id, lit);
  }
  return steps;
}
const valueOf = (node: Node): PyValue => (node.kind === "paren" ? valueOf(node.inner) : (node as Extract<Node, { kind: "lit" }>).value);

/** The expression being worked out, in a light "working" panel. */
function Working({ step, label, proof }: { step: ExprStep; label: string; proof?: string }) {
  return (
    <figure className="code pyinput-work" data-proof={proof}>
      <figcaption>{label}</figcaption>
      <ExprLine step={step} />
    </figure>
  );
}

/* ------------------------------------------------------------ 1. input() */

const INPUT_START = "x = input()        # user types 25\nprint(x)\nprint(type(x))";

const INPUT_PREDICT: PredictSpec = {
  question: "The user types 25. What type does x have?",
  options: ["int", "str", "float"],
  answer: 1,
  explain: "input() always returns a string (str), even if the user types a number.",
};

export function InputDemo() {
  const [source, setSource] = useState(INPUT_START);
  const [inputs, setInputs] = useState<string[]>(["25"]);
  const [changed, setChanged] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const r = useCodeRun(source, inputs, "last");
  const x = r.shown.env.x;
  const update = (next: string[]) => {
    setInputs(next);
    setChanged(true);
  };

  return (
    <>
      <DemoFrame
        title="What does input() give back?"
        caption="Type anything as the user. Number or not, input() hands back text, so x always stores a string."
        controls={
          <>
            <TryOwn
              label="The user types"
              value={inputs[0] ?? ""}
              onValue={(value) => {
                update([value]);
                replay.replay();
              }}
              examples={["25", "36.5", "Ravi"].map((value) => ({ value }))}
              check={(text) => (text.length === 0 ? "Type something: input() waits until the user presses Enter." : null)}
              maxLength={16}
            />
            <Readout>{x ? `x = ${repr(x)}\ntype(x) → <class '${x.t}'>` : "input() is waiting…\ntype and press Enter"}</Readout>
            <PredictHint spec={INPUT_PREDICT} guess={guess} onGuess={setGuess} revealed={changed} />
            <More label="Edit the program">
              <CodeEditor
                value={source}
                onChange={(value) => {
                  setSource(value);
                  setChanged(true);
                }}
              />
            </More>
          </>
        }
        footer={
          <div className="pyinput-foot">
            <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
            <div className="pyinput-io">
              <CodeView label="main.py" lines={r.lines} />
              <PyConsole run={r.shown} inputs={inputs} onInputs={update} />
            </div>
          </div>
        }
      >
        <div className="pyinput-picrow" data-proof="pic">
          <KeyboardPicture key={replay.key} value={r.full.waiting && !x ? null : (inputs[0] ?? null)} stage={x ? 2 : 0} />
          <ReplayButton onClick={replay.replay} />
        </div>
        <div className="pyinput-row">
          <div data-proof="locker">
            <VarBoxes items={lockers(r.shown.env, Object.keys(r.shown.env))} empty="x is empty: input() is still waiting." />
          </div>
          {x ? (
            <p className="pyinput-typeline" data-proof="type">
              <code>type(x)</code> → <code>&lt;class '{x.t}'&gt;</code> <TypeBadge type={x.t} />
            </p>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-input"
        revealed={changed}
        items={[
          {
            kind: "choice",
            prompt: "What does input() return when the user types 25?",
            options: ['"25", a string', "25, an integer", "25.0, a float"],
            answer: 0,
            explain: "It always returns a string (str), even if the user types a number.",
            hint: "Look at the quotes around the value in the x locker.",
            proof: '[data-proof="locker"]',
          },
          {
            kind: "choice",
            prompt: "x = input() and the user types 3.5. What does print(type(x)) show?",
            options: ["<class 'str'>", "<class 'float'>"],
            answer: 0,
            explain: "Whatever is typed, input() returns a str.",
            hint: "Type 3.5 as the user and read the type line.",
            proof: '[data-proof="type"]',
          },
          {
            kind: "choice",
            prompt: "What does input() do when the program reaches it?",
            options: ["Pauses and waits for the user to type a value and press Enter", "Prints the value of x"],
            answer: 0,
            explain: "input() pauses the program and waits for the user to type a value and press Enter.",
            hint: "Press ↻ Run again in the Output panel and watch the program.",
            proof: '[data-proof="pic"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------- 2. Type conversion */

const FUNCS = ["int", "float", "str"] as const;

const CONVERT_PREDICT: PredictSpec = {
  question: 'What does float("2.5") give?',
  options: ["2.5, a float", '"2.5", still a string', "ValueError"],
  answer: 0,
  explain: 'float() converts to a float: float("2.5") gives 2.5.',
};

function checkLiteral(text: string): string | null {
  const t = text.trim();
  if (!t) return 'Type a value: text in quotes like "12", or a number like 99.';
  if (/^"[^"]{0,12}"$|^'[^']{0,12}'$/.test(t)) return null;
  if (/^-?\d{1,7}(\.\d{1,4})?$/.test(t)) return null;
  if (/^["']/.test(t)) return "Close the quotes, and keep the text short (12 characters).";
  return 'Write text in quotes, like "12" or "hello", or a plain number like 99 or 7.9.';
}

function machineNote(fn: string, input: PyValue, ok: boolean): string {
  if (fn === "str") return "str() can write any value as text: it just puts it in quotes.";
  if (input.t === "str") {
    const text = String(input.v);
    if (fn === "int") return ok ? `"${text}" has only digits, so it can become a whole number.` : `"${text}" is not a whole number written in digits${text.includes(".") ? " (the dot is not allowed)" : ""}, so int() cannot convert it.`;
    return ok ? `"${text}" looks like a number, so it can become a float.` : `"${text}" does not look like a number, so float() cannot convert it.`;
  }
  if (fn === "int") return input.t === "float" ? "int() cuts off the decimal part. It does not round." : "It is already a whole number.";
  return "float() gives the number a decimal part.";
}

export function ConvertDemo() {
  const [literal, setLiteral] = useState('"12"');
  const [fn, setFn] = useState<(typeof FUNCS)[number]>("int");
  const [tried, setTried] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const player = useStepPlayer(3, "last", 1000);
  const at = player.index;
  const source = `x = ${fn}(${literal})\nprint(x, type(x))`;
  const run = runProgram(source);
  const before = runProgram(`v = ${literal}`).env.v ?? { t: "str", v: literal };
  const after = run.env.x ?? null;
  const err = run.lines.find((line) => line.kind === "err");
  const note = (key: string) => setTried((current) => new Set(current).add(key));
  const captions = [
    `Step 1: in goes ${repr(before)}, ${an(typeName(before))}.`,
    `Step 2: ${fn}() checks it: ${machineNote(fn, before, Boolean(after))}`,
    after ? `Step 3: out comes ${repr(after)}, now ${an(typeName(after))}.` : `Step 3: the machine jams. Python stops with ${err && err.kind === "err" ? err.text : "an error"}.`,
  ];

  return (
    <>
      <DemoFrame
        title="The converter machine"
        caption="Put a value in and pick a function. Step through: the value goes in, gets checked, and comes out with a new type, or the machine jams with a ValueError."
        controls={
          <>
            <TryOwn
              label="Value in"
              value={literal}
              onValue={(value) => {
                setLiteral(value.trim());
                note(`${value.trim()}-${fn}`);
                player.play();
              }}
              examples={[{ value: '"12"' }, { value: '"2.5"' }, { value: "99" }]}
              check={checkLiteral}
              hint='Text in quotes ("7", "hello") or a number (99, 7.9).'
              maxLength={16}
            />
            <Segmented
              label="Function"
              value={fn}
              onChange={(value) => {
                setFn(value);
                note(`${literal}-${value}`);
                player.play();
              }}
              options={FUNCS.map((value) => ({ value, label: `${value}()` }))}
            />
            <PredictHint spec={CONVERT_PREDICT} guess={guess} onGuess={setGuess} revealed={tried.has('"2.5"-float')} />
          </>
        }
        footer={
          <div className="pyinput-foot">
            <StepPlayer steps={player} caption={captions[at]} label="Watch the conversion step by step" />
            <div className="pyinput-io">
              <CodeView label="main.py" lines={viewOf(source, at < 2 ? { 1: "run" } : err ? { 1: "bad" } : { 1: "hl", 2: "hl" })} />
              <PyConsole run={at === 2 ? run : EMPTY} />
            </div>
          </div>
        }
      >
        <div data-proof="out" className="pyinput-wide">
          <MachinePicture
            inText={repr(before)}
            inType={typeName(before)}
            fn={`${fn}()`}
            outText={after ? repr(after) : null}
            outType={after ? typeName(after) : null}
            stage={at}
          />
        </div>
        <p className="pyinput-typeline">
          <code>{repr(before)}</code> <TypeBadge type={typeName(before)} /> <span className="pyinput-arrow">→ {fn}() →</span>{" "}
          {at < 2 ? <span className="pyinput-dim">…</span> : after ? (
            <>
              <code>{repr(after)}</code> <TypeBadge type={typeName(after)} />
            </>
          ) : (
            <span className="pyinput-errchip">ValueError</span>
          )}
        </p>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-convert"
        revealed={tried.size >= 2}
        items={[
          {
            kind: "choice",
            prompt: 'What does int("12") give?',
            options: ["12, an integer", '"12", a string', "ValueError"],
            answer: 0,
            explain: 'int() converts to an integer: int("12") gives 12.',
            hint: 'Put "12" into int() and look at the label that comes out.',
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "What does str(99) give?",
            options: ['"99", a string', "99, an integer"],
            answer: 0,
            explain: 'str() converts to a string: str(99) gives "99".',
            hint: "Put 99 into str(): does the result get quotes?",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "Why is type conversion needed after input()?",
            options: ["input() gives a string, but calculations need numbers", "input() gives a number, but print() needs text"],
            answer: 0,
            explain: "It is needed because input() gives a string, but calculations need numbers.",
            hint: "What type does input() always hand back?",
            proof: '[data-proof="out"]',
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------- 3. Predicting results */

const CARDS: { tag: string; code: string; options: string[] }[] = [
  { tag: "a", code: 'print(int("25") + 5)', options: ["30", "255", "Error"] },
  { tag: "b", code: 'print(float("3"))', options: ["3", "3.0", "Error"] },
  { tag: "c", code: "print(int(7.9))", options: ["7", "8", "Error"] },
  { tag: "d", code: 'print(str(12) + "3")', options: ["15", "123", "Error"] },
  { tag: "e", code: 'print(int("2.5"))', options: ["2", "2.5", "Error"] },
];
const inner = (code: string) => code.replace(/^print\(/, "").replace(/\)$/, "");
const CARD_RUNS = CARDS.map((card) => runProgram(card.code));
const cardAnswer = (index: number) => (CARD_RUNS[index].errorLine ? "Error" : (CARD_RUNS[index].lines[0] as { text: string }).text);

const ROUND_PREDICT: PredictSpec = {
  question: "int(7.9): does int() round or cut?",
  options: ["It rounds up to 8", "It cuts off the decimal part: 7"],
  answer: 1,
  explain: "int() removes the decimal part; it does not round up.",
};

function checkExpr(text: string): string | null {
  const t = text.trim();
  if (!t) return 'Type an expression, e.g. int("25") + 5.';
  if (/\binput\s*\(/.test(t)) return "No input() here: use values, e.g. int(\"7\").";
  if (/\bprint\s*\(/.test(t)) return "Leave out print(): type only what goes inside it.";
  try {
    parseExpr(t);
  } catch (error) {
    return `Python would say: ${(error as Error).message}`;
  }
  return null;
}

export function PredictDemo() {
  const [guesses, setGuesses] = useState<Record<number, string>>({ 0: "30" });
  const [ran, setRan] = useState<Set<number>>(new Set([0]));
  const [guess, setGuess] = useState<number | null>(null);
  const [expr, setExpr] = useState(inner(CARDS[0].code));
  const steps = useMemo(() => reduceSteps(expr), [expr]);
  const player = useStepPlayer(steps.length, "first");
  const at = Math.min(player.index, steps.length - 1);
  const step = steps[at];
  const allRan = ran.size === CARDS.length;
  const right = CARDS.filter((_, index) => ran.has(index) && guesses[index] === cardAnswer(index)).length;
  const source = `print(${expr})`;
  const run = runProgram(source);
  const last = at === steps.length - 1;
  const caption = step.error
    ? `Step ${at + 1}: Python stops: ${step.error}`
    : at === 0
      ? `Step 1: the highlighted part is worked out first.`
      : `Step ${at + 1}: ${step.note}${last ? " → this is what print() shows." : "."}`;

  return (
    <>
      <DemoFrame
        title="Predict, then run"
        caption="Pick what each statement prints (or Error), then press Run. Step through any card to see why. (a) is done as an example."
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setRan(new Set(CARDS.map((_, index) => index)))}>
              ▶ Run all
            </button>
            <button
              type="button"
              className="button button-small"
              onClick={() => {
                setGuesses({ 0: "30" });
                setRan(new Set([0]));
              }}
            >
              Reset cards
            </button>
            <Readout>{`${right} of ${ran.size} predictions right${allRan ? "" : `\n${CARDS.length - ran.size} still to run`}`}</Readout>
            <TryOwn
              label="Step through your own"
              value={expr}
              onValue={(value) => setExpr(value.trim())}
              examples={[{ value: 'int("25") + 5' }, { value: 'str(12) + "3"' }, { value: 'int("2.5")' }]}
              check={checkExpr}
              hint='What goes inside print( ), e.g. float("7") * 2'
              maxLength={40}
            />
            <PredictHint spec={ROUND_PREDICT} guess={guess} onGuess={setGuess} revealed={ran.has(2)} />
          </>
        }
        footer={
          <div className="pyinput-foot">
            <Working key={`${expr}-${at}`} step={step} label={`Working: print(${expr})`} proof="work" />
            <StepPlayer steps={player} caption={caption} label="Work it out step by step" />
            <PyConsole run={last ? run : EMPTY} />
          </div>
        }
      >
        <ol className="py-cards pyinput-cards" data-proof="cards">
          {CARDS.map((card, index) => {
            const done = ran.has(index);
            const answer = cardAnswer(index);
            const mine = guesses[index];
            const state = done && mine ? (mine === answer ? " is-right" : " is-wrong") : "";
            const out = CARD_RUNS[index].lines[0];
            const chain = reduceSteps(inner(card.code));
            return (
              <li key={card.tag} className={`py-card${state}`} data-proof={`card-${card.tag}`}>
                <p className="py-card-head">
                  <span className="py-card-tag">({card.tag})</span>
                  <code>{card.code}</code>
                </p>
                <div className="py-card-picks" role="group" aria-label={`Prediction for (${card.tag})`}>
                  {card.options.map((option) => (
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
                {done && out ? (
                  <>
                    <p className={out.kind === "err" ? "py-card-out is-error pyinput-shake" : "py-card-out"}>
                      <span>{mine ? (mine === answer ? "✓" : "✕") : "→"}</span> {out.kind === "in" ? "" : out.text}
                    </p>
                    <p className="pyinput-chain">{chain.slice(1).map((item) => item.note ?? item.error).join("  →  ")}</p>
                    <button type="button" className="button button-small pyinput-stepbtn" onClick={() => setExpr(inner(card.code))}>
                      Step through ({card.tag})
                    </button>
                  </>
                ) : null}
              </li>
            );
          })}
        </ol>
        <More label="Picture: does int() round or cut?">
          <CutPicture />
        </More>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-predict"
        revealed={allRan}
        items={[
          {
            kind: "choice",
            prompt: "What does print(int(7.9)) print?",
            options: ["7", "8", "7.9"],
            answer: 0,
            explain: "int() removes the decimal part; it does not round up.",
            hint: "int() uses scissors, not rounding.",
            proof: '[data-proof="card-c"]',
          },
          {
            kind: "choice",
            prompt: "Which statement gives a ValueError?",
            options: ['int("2.5")', 'float("3")', "int(7.9)"],
            answer: 0,
            explain: "int() cannot convert a string that contains a decimal point.",
            hint: "Which one asks int() to read text with a dot in it?",
            proof: '[data-proof="card-e"]',
          },
          {
            kind: "choice",
            prompt: 'What does print(str(12) + "3") print?',
            options: ["123", "15"],
            answer: 0,
            explain: 'str(12) is "12", which is joined with "3".',
            hint: "After str(12), both sides of + are text.",
            proof: '[data-proof="card-d"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------- 4. Adding two input numbers */

const ADD_WITH = "a = int(input())    # user types 10\nb = int(input())    # user types 20\ntotal = a + b\nprint(total)";
const ADD_WITHOUT = "a = input()\nb = input()\nprint(a + b)";

const ADD_PREDICT: PredictSpec = {
  question: "Without int(), the user types 10 and 20. What prints?",
  context: "Program: a = input(), then b = input(), then print(a + b).",
  options: ["30", "1020", "An error"],
  answer: 1,
  explain: 'Both are strings, so "10" + "20" joins the text and gives 1020.',
};

const checkPair = (text: string) => (/^\s*-?\d{1,6}\s+-?\d{1,6}\s*$/.test(text) ? null : "Type two whole numbers with a space between them, like 10 20.");

export function AddDemo() {
  const [inputs, setInputs] = useState<string[]>(["10", "20"]);
  const [changed, setChanged] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const player = useStepPlayer(4, "last");
  const at = player.index;
  const update = (next: string[]) => {
    setInputs(next);
    setChanged(true);
    player.play();
  };
  const left = runProgram(ADD_WITHOUT, inputs, Math.min(at + 1, 3));
  const right = runProgram(ADD_WITH, inputs, at + 1);
  const leftFull = runProgram(ADD_WITHOUT, inputs);
  const rightFull = runProgram(ADD_WITH, inputs);
  const [a = "?", b = "?"] = inputs;
  const joined = leftFull.lines.filter((l) => l.kind === "out").map((l) => (l as { text: string }).text)[0] ?? null;
  const total = rightFull.env.total ? fmt(rightFull.env.total) : null;
  const captions = [
    `Step 1: the user types ${a}. Left: a = "${a}" (str). Right: int("${a}") → ${a} (int).`,
    `Step 2: the user types ${b}. Left: b = "${b}" (str). Right: int("${b}") → ${b} (int).`,
    `Step 3: left: "${a}" + "${b}" glues the text → ${joined ?? "?"}. Right: ${a} + ${b} adds → ${total ?? "?"}.`,
    `Step 4: the same keys were typed, but the answers differ: ${joined ?? "?"} versus ${total ?? "?"}.`,
  ];
  const waiting = leftFull.waiting || rightFull.waiting;

  return (
    <>
      <DemoFrame
        wide
        title="10 + 20: 1020 or 30?"
        caption="The same two inputs go into both programs. Step through: without int() the strings are glued together; with int() the numbers are added."
        controls={
          <>
            <TryOwn
              label="The user types two numbers"
              value={inputs.join(" ")}
              onValue={(value) => update(value.trim().split(/\s+/))}
              examples={[{ value: "10 20" }, { value: "7 5" }, { value: "100 1" }]}
              check={checkPair}
              maxLength={16}
            />
            <PredictHint spec={ADD_PREDICT} guess={guess} onGuess={setGuess} revealed={changed} />
          </>
        }
        footer={<StepPlayer steps={player} caption={waiting ? "The programs are waiting for the user to type two numbers." : captions[at]} label="Run both programs step by step" />}
      >
        <div className="py-pair">
          <section className="py-side pyinput-side is-bad" data-proof="join">
            <p className="versus-title">
              Without int() <span className="py-count is-bad">glues text</span>
            </p>
            <JoinPicture a={a} b={b} stage={at} />
            <VarBoxes items={lockers(left.env, ["a", "b"])} empty="No variables yet." />
            <CodeView label="main.py" lines={viewOf(ADD_WITHOUT, at >= 2 ? { 3: "bad" } : { [at + 1]: "run" })} />
            <PyConsole run={at >= 2 ? leftFull : { ...left, lines: left.lines.filter((l) => l.kind === "in") }} inputs={inputs} onInputs={update} />
          </section>
          <section className="py-side pyinput-side is-ok" data-proof="add">
            <p className="versus-title">
              With int() <span className="py-count">adds numbers</span>
            </p>
            <CoinsPicture a={a} b={b} sum={total} stage={at} />
            <VarBoxes items={lockers(right.env, ["a", "b", "total"])} empty="No variables yet." />
            <CodeView label="main.py" lines={viewOf(ADD_WITH, { [at + 1]: at === 3 ? "ok" : "run" })} />
            <PyConsole run={at >= 3 ? rightFull : { ...right, lines: right.lines.filter((l) => l.kind === "in") }} inputs={inputs} onInputs={update} />
          </section>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-add"
        revealed={changed}
        items={[
          {
            kind: "choice",
            prompt: 'What does "10" + "20" give?',
            options: ['"1020"', "30"],
            answer: 0,
            explain: "+ with two strings joins them (concatenation) instead of adding them.",
            hint: "Watch the two text cards in the left program.",
            proof: '[data-proof="join"]',
          },
          {
            kind: "choice",
            prompt: "Which function fixes the sum so it prints 30?",
            context: "Program: a = input(), then b = input(), then print(a + b). The user types 10 and 20 and it prints 1020.",
            options: ["int()", "str()", "type()"],
            answer: 0,
            explain: "a and b hold the strings \"10\" and \"20\". Convert them into numbers with int() before adding: a = int(input()).",
            hint: "Read the first two lines of the right program.",
            proof: '[data-proof="add"]',
          },
          {
            kind: "choice",
            prompt: "With int(), the user types 7 and 5. What prints?",
            context: "Program: a = input(), then b = input(), then print(a + b). The user types 10 and 20 and it prints 1020.",
            options: ["12", "75"],
            answer: 0,
            explain: "With a = int(input()) and b = int(input()), both are integers, so + adds them: 7 + 5 = 12.",
            hint: "Pick the 7 5 example and look at the right side.",
            proof: '[data-proof="add"]',
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------- 5. Building a message */

const MSG_WITH =
  'name = input()          # user types Ravi\nyear = int(input())     # user types 2008\nage = 2030 - year\nmessage = name + " will be " + str(age) + " years old in 2030"\nprint(message)';
const MSG_WITHOUT = MSG_WITH.replace("str(age)", "age");

const MSG_PREDICT: PredictSpec = {
  question: "What happens if str(age) is replaced by just age?",
  context: 'Program: name = input(), year = int(input()), age = 2030 - year, then message = name + " will be " + str(age) + " years old in 2030".',
  options: ["The message still prints", "TypeError: + cannot join a string and an integer"],
  answer: 1,
  explain: 'Without str(age), Python gives TypeError: can only concatenate str (not "int") to str.',
};

const checkName = (text: string) => (/^[A-Za-z][A-Za-z ]{0,13}$/.test(text) ? null : "Type a name using letters, up to 14 characters.");
const checkYear = (text: string) => {
  if (!/^\d{4}$/.test(text.trim())) return "Type a 4-digit birth year, like 2008.";
  const year = Number(text);
  return year < 1900 || year > 2030 ? "Keep the year between 1900 and 2030." : null;
};

export function MessageDemo() {
  const [inputs, setInputs] = useState<string[]>(["Ravi", "2008"]);
  const [useStr, setUseStr] = useState(true);
  const [triedOff, setTriedOff] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const source = useStr ? MSG_WITH : MSG_WITHOUT;
  const r = useCodeRun(source, inputs, "last");
  const env = r.shown.env;
  const name = env.name;
  const age = env.age;
  const atLine4 = r.line === 4 || r.shown.errorLine === 4 || Boolean(env.message);
  const broken = !useStr && atLine4 && r.shown.errorLine === 4;
  const pieces: { text: string; type: string; bad?: boolean; fix?: boolean }[] = [
    { text: name ? repr(name) : "name", type: name ? "str" : "?" },
    { text: '" will be "', type: "str" },
    useStr ? { text: age ? `str(${fmt(age)}) → "${fmt(age)}"` : "str(age)", type: age ? "str" : "?", fix: true } : { text: age ? fmt(age) : "age", type: age ? age.t : "?", bad: Boolean(age) },
    { text: '" years old in 2030"', type: "str" },
  ];
  const look = r.line === 1 ? "name" : r.line === 2 ? "year" : r.line === 3 ? "age" : r.line === 4 ? "message" : null;

  return (
    <>
      <DemoFrame
        title="Build the message"
        caption="Type a name and a birth year, then step through. Text pieces join with +; a number piece must first become text with str()."
        controls={
          <>
            <TryOwn label="Name" value={inputs[0] ?? ""} onValue={(value) => setInputs([value, inputs[1] ?? "2008"])} examples={[{ value: "Ravi" }]} check={checkName} maxLength={14} />
            <TryOwn
              label="Birth year"
              value={inputs[1] ?? ""}
              onValue={(value) => setInputs([inputs[0] ?? "Ravi", value.trim()])}
              examples={["2008", "2006", "2010"].map((value) => ({ value }))}
              check={checkYear}
              inputMode="numeric"
              maxLength={4}
            />
            <Segmented
              label="Age in the message"
              value={useStr ? "on" : "off"}
              onChange={(value) => {
                setUseStr(value === "on");
                if (value === "off") setTriedOff(true);
              }}
              options={[
                { value: "on", label: "str(age)" },
                { value: "off", label: "age (no str)" },
              ]}
            />
            <PredictHint spec={MSG_PREDICT} guess={guess} onGuess={setGuess} revealed={triedOff} />
          </>
        }
        footer={
          <div className="pyinput-foot">
            <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
            <div className="pyinput-io is-stack">
              <CodeView label="main.py" lines={r.lines} />
              <PyConsole run={r.shown} inputs={inputs} onInputs={setInputs} />
            </div>
          </div>
        }
      >
        <PuzzlePicture fixed={useStr} />
        <p className={atLine4 ? "py-pieces pyinput-pieces is-join" : "py-pieces pyinput-pieces"} aria-label="The message, piece by piece" data-proof="pieces">
          {pieces.map((piece, index) => (
            <span key={`${index}-${piece.text}`} className={piece.bad ? (broken ? "py-piece is-bad pyinput-shake" : "py-piece is-bad") : piece.fix ? "py-piece is-fix" : "py-piece"} style={{ animationDelay: `${index * 120}ms` }}>
              {index > 0 ? <span className="py-plus">+</span> : null}
              <code>{piece.text}</code>
              {piece.type !== "?" ? <TypeBadge type={piece.type} /> : null}
            </span>
          ))}
        </p>
        <div data-proof="vars">
          <VarBoxes items={lockers(env, ["name", "year", "age", "message"], look)} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-message"
        revealed={triedOff}
        items={[
          {
            kind: "choice",
            prompt: 'Which function fixes this error? TypeError: can only concatenate str (not "int") to str',
            options: ["str()", "int()", "input()"],
            answer: 0,
            explain: "The + operator cannot join a string and an integer, so convert the age with str().",
            hint: "Which piece does not fit between the text pieces?",
            proof: '[data-proof="pieces"]',
          },
          {
            kind: "choice",
            prompt: "Why is the birth year converted with int()?",
            context: 'Program: name = input(), year = int(input()), age = 2030 - year, then message = name + " will be " + str(age) + " years old in 2030".',
            options: ["To calculate the age", "To print it in the message"],
            answer: 0,
            explain: "input() gives a string, so the birth year must be converted with int() to calculate age = 2030 - year.",
            hint: "Look at line 3: what does 2030 - year need?",
            proof: '[data-proof="vars"]',
          },
          {
            kind: "choice",
            prompt: 'Why are there spaces inside " will be "?',
            context: 'Program: name = input(), year = int(input()), age = 2030 - year, then message = name + " will be " + str(age) + " years old in 2030".',
            options: ["So the words do not run together in the message", "Python needs spaces around every string"],
            answer: 0,
            explain: "Note the spaces inside the quotes: + joins text exactly as it is.",
            hint: "+ glues pieces exactly as they are, with nothing added.",
            proof: '[data-proof="pieces"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------- 6. Celsius to Fahrenheit (float) */

const TEMP_FLOAT = 'c = input()                 # user types 36.5\nprint(type(c))\nc = float(c)\nprint(type(c))\nf = c * 9 / 5 + 32\nprint("Fahrenheit:", f)';
const TEMP_INT = TEMP_FLOAT.replace("c = float(c)", "c = int(c)");

const TEMP_PREDICT: PredictSpec = {
  question: "You switch float(c) to int(c) with the input 36.5. What happens?",
  context: 'Program: c = input() (the user types 36.5), then c = float(c), then f = c * 9 / 5 + 32, then print("Fahrenheit:", f).',
  options: ["It prints 97.7", 'ValueError: int() cannot convert the string "36.5"', "It prints 97"],
  answer: 1,
  explain: "c holds the string \"36.5\" from input(). int(\"36.5\") gives ValueError: invalid literal for int() with base 10: '36.5'.",
};

const checkTemp = (text: string) => (/^-?\d{1,3}(\.\d{1,2})?$/.test(text.trim()) ? null : "Type a temperature, like 36.5 or 100.");

type TempStep = { line: number; stop: number; caption: string; formula?: number };

export function FloatDemo() {
  const [inputs, setInputs] = useState<string[]>(["36.5"]);
  const [conv, setConv] = useState<"float" | "int">("float");
  const [triedInt, setTriedInt] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const source = conv === "float" ? TEMP_FLOAT : TEMP_INT;
  const full = runProgram(source, inputs);
  const typed = inputs[0] ?? "";
  const converted = runProgram(source, inputs, 3).env.c;
  const fsteps = useMemo(() => (converted && converted.t !== "str" ? reduceSteps(`${repr(converted)} * 9 / 5 + 32`) : []), [converted?.t, converted?.v]);
  const list: TempStep[] = [];
  if (full.waiting && !inputs.length) list.push({ line: 1, stop: 1, caption: "Step 1: input() waits for the user to type a temperature." });
  else {
    list.push({ line: 1, stop: 1, caption: `Step 1: c = input() → c holds "${typed}", a str.` });
    list.push({ line: 2, stop: 2, caption: "Step 2: print(type(c)) shows <class 'str'>: it is still text, so no maths yet." });
    if (full.errorLine === 3) {
      const err = full.lines.find((l) => l.kind === "err");
      list.push({ line: 3, stop: 3, caption: `Step 3: ${conv}("${typed}") cannot convert text with a decimal point → ${err && err.kind === "err" ? err.text : "error"}` });
    } else if (converted) {
      list.push({ line: 3, stop: 3, caption: `Step 3: ${conv}(c) turns "${typed}" into ${fmt(converted)}, ${an(converted.t)}; the old string is gone.` });
      list.push({ line: 4, stop: 4, caption: `Step 4: print(type(c)) now shows <class '${converted.t}'>.` });
      const why = ["× and / go first, left to right", "then the division", "+ comes last"];
      for (let i = 1; i < fsteps.length; i += 1) list.push({ line: 5, stop: i === fsteps.length - 1 ? 5 : 4, formula: i, caption: `Step ${list.length + 1}: ${fsteps[i].note} (${why[i - 1] ?? "next"}).` });
      const f = full.env.f;
      list.push({ line: 6, stop: 6, caption: `Step ${list.length + 1}: print shows Fahrenheit: ${f ? fmt(f) : "?"}.` });
    }
  }
  const player = useStepPlayer(list.length, "last");
  const at = Math.min(player.index, list.length - 1);
  const now = list[at];
  const part = at === list.length - 1 ? full : runProgram(source, inputs, now.stop);
  const c = part.env.c;
  const f = part.env.f;
  const formulaAt = now.formula ?? (now.line === 6 ? fsteps.length - 1 : 0);
  const tones: Record<number, ViewLine["tone"]> = { [now.line]: part.errorLine === now.line ? "bad" : "run" };
  const update = (next: string[]) => {
    setInputs(next);
    player.play();
  };

  return (
    <>
      <DemoFrame
        title="Celsius to Fahrenheit"
        caption="Type a temperature and step through: its type changes from str to float, then the formula is worked out left to right."
        controls={
          <>
            <TryOwn label="The user types (°C)" value={typed} onValue={(value) => update([value.trim()])} examples={["36.5", "36", "100"].map((value) => ({ value }))} check={checkTemp} inputMode="decimal" maxLength={7} />
            <Segmented
              label="Convert c with"
              value={conv}
              onChange={(value) => {
                setConv(value);
                if (value === "int") setTriedInt(true);
                player.play();
              }}
              options={[
                { value: "float", label: "float(c)" },
                { value: "int", label: "int(c)" },
              ]}
            />
            <PredictHint spec={TEMP_PREDICT} guess={guess} onGuess={setGuess} revealed={triedInt} />
          </>
        }
        footer={
          <div className="pyinput-foot">
            <StepPlayer steps={player} caption={now.caption} label="Run the program step by step" />
            <div className="pyinput-io">
              <CodeView label="main.py" lines={viewOf(source, tones)} />
              <PyConsole run={part} inputs={inputs} onInputs={update} />
            </div>
          </div>
        }
      >
        <div className="pyinput-thermo-row">
          <div data-proof="thermo">
            <ThermoPicture celsius={c && c.t !== "str" ? (c.v as number) : null} fahrenheit={f ? fmt(f) : null} />
          </div>
          <div className="pyinput-stack">
            <div data-proof="vars">
              <VarBoxes items={lockers(part.env, ["c", "f"], now.line === 3 || now.line === 1 ? "c" : now.line === 5 && f ? "f" : null)} empty="c is empty: input() is waiting." />
            </div>
            {fsteps.length ? (
              <Working step={fsteps[formulaAt]} label={formulaAt === 0 ? "BODMAS: f = c * 9 / 5 + 32" : formulaAt === fsteps.length - 1 ? "Result" : `After step ${formulaAt}`} proof="formula" />
            ) : full.errorLine ? (
              <p className="board-miss pyinput-shake" data-proof="formula">
                The program stopped on line 3, so the formula never runs.
              </p>
            ) : null}
          </div>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-float"
        revealed={triedInt}
        items={[
          {
            kind: "choice",
            prompt: "What is 36.5 °C in Fahrenheit?",
            context: "The program uses f = c * 9 / 5 + 32, where c is the temperature in °C.",
            options: ["97.7", "65.7", "97"],
            answer: 0,
            explain: "36.5 × 9 = 328.5; 328.5 / 5 = 65.7; 65.7 + 32 = 97.7.",
            hint: "Do not stop after the division: + 32 comes last.",
            proof: '[data-proof="formula"]',
          },
          {
            kind: "choice",
            prompt: "What does int(36.5) give?",
            options: ["36", "37", "36.5"],
            answer: 0,
            explain: "int(36.5) cuts the value down to 36, giving a wrong answer. That is why float() is used.",
            hint: "int() cuts off the decimal part; it never rounds.",
            proof: '[data-proof="vars"]',
          },
          {
            kind: "choice",
            prompt: "In c * 9 / 5 + 32, what does Python do first?",
            options: ["Multiplication and division from left to right, then addition", "The addition first"],
            answer: 0,
            explain: "Python follows BODMAS: multiplication and division from left to right, then addition.",
            hint: "Step through the formula and watch which part is highlighted first.",
            proof: '[data-proof="formula"]',
          },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------- 7. Checking with type() (bill) */

const BILL =
  'qty = input()          # user types 12\nprice = input()        # user types 49.5\nprint(type(qty), type(price))\nqty = int(qty)\nprice = float(price)\nprint(type(qty), type(price))\ntotal = qty * price\nmessage = "Total: " + str(total)\nprint(type(total), type(str(total)))\nprint(message)';
const EDGE_BAD = reduceSteps('int("49.5")');
const EDGE_GOOD = reduceSteps('int(float("49.5"))');

const BILL_PREDICT: PredictSpec = {
  question: "qty is an int and price is a float. What type is total = qty * price?",
  options: ["int", "float", "str"],
  answer: 1,
  explain: "An int multiplied by a float gives a float: 12 × 49.5 = 594.0.",
};

const checkBill = (text: string) => {
  const parts = text.trim().split(/\s+/);
  if (parts.length !== 2) return "Type the quantity and the price with a space, like 12 49.5.";
  if (!/^\d{1,4}$/.test(parts[0])) return `The quantity must be a whole number for int(): "${parts[0]}" is not.`;
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(parts[1])) return `The price must look like a number for float(): "${parts[1]}" does not.`;
  return null;
};

export function TypeCheckDemo() {
  const [inputs, setInputs] = useState<string[]>(["12", "49.5"]);
  const [edge, setEdge] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const r = useCodeRun(BILL, inputs, "last");
  const env = r.shown.env;
  const lookName = r.line ? (/^(\w+)\s*=/.exec(BILL.split("\n")[r.line - 1])?.[1] ?? null) : null;
  const stepped = r.steps.moved && r.steps.index >= 6;

  return (
    <>
      <DemoFrame
        wide
        title="Check every conversion with type()"
        caption="Step through the billing program. Each parcel wears a type label; watch the labels change from str to int and float."
        controls={
          <>
            <TryOwn
              label="The user types: quantity and price"
              value={inputs.join(" ")}
              onValue={(value) => setInputs(value.trim().split(/\s+/))}
              examples={[{ value: "12 49.5" }, { value: "2 49.5" }]}
              check={checkBill}
              maxLength={14}
            />
            <div className="field" data-proof="edge">
              <span className="field-label">Edge case</span>
              <button type="button" className={edge ? "button button-done ai-run" : "button ai-run"} aria-pressed={edge} onClick={() => setEdge((value) => !value)}>
                {edge ? '✓ Showing int("49.5")' : 'Try int("49.5")'}
              </button>
            </div>
            <PredictHint spec={BILL_PREDICT} guess={guess} onGuess={setGuess} revealed={stepped} />
          </>
        }
        footer={
          <div className="pyinput-foot">
            <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
            <div className="pyinput-io">
              <CodeView label="bill.py" lines={r.lines} />
              <PyConsole run={r.shown} inputs={inputs} onInputs={setInputs} />
            </div>
          </div>
        }
      >
        <div className="py-pair pyinput-bill">
          <div className="pyinput-stack">
            <ParcelPicture
              parcels={["qty", "price", "total", "message"].map((name) => ({ name, type: env[name] ? typeName(env[name]) : null, look: name === lookName }))}
            />
            <div data-proof="vars">
              <VarBoxes items={lockers(env, ["qty", "price", "total", "message"], lookName)} />
            </div>
          </div>
          {edge ? (
            <div className="pyinput-stack pyinput-edge">
              <Working step={EDGE_BAD[EDGE_BAD.length - 1]} label='int("49.5")' />
              <Working step={EDGE_GOOD[EDGE_GOOD.length - 1]} label='int(float("49.5"))' />
              <p className="pyinput-chain">{EDGE_GOOD.slice(1).map((s) => s.note).join("  →  ")}</p>
              <p className="panel-note">int() only converts strings that look like whole numbers. float() first, then int(), gives 49.</p>
            </div>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyinput"
        conceptId="py-typecheck"
        revealed={stepped}
        items={[
          {
            kind: "choice",
            prompt: 'What does int("49.5") give?',
            options: ["ValueError", "49", "50"],
            answer: 0,
            explain: "int() can only convert strings that look like whole numbers: ValueError: invalid literal for int() with base 10: '49.5'.",
            hint: 'Press Try int("49.5") and read the result.',
            proof: '[data-proof="edge"]',
          },
          {
            kind: "choice",
            prompt: 'Which gives the whole number 49 from "49.5"?',
            options: ['int(float("49.5"))', 'int("49.5")', 'str("49.5")'],
            answer: 0,
            explain: 'float("49.5") first, then int(), gives 49.',
            hint: "Turn the text into a float first; then int() can cut it.",
            proof: '[data-proof="edge"]',
          },
          {
            kind: "choice",
            prompt: 'Why is str() used in "Total: " + str(total)?',
            context: "In the bill program, total = qty * price = 12 * 49.5 = 594.0, which is a float.",
            options: ["+ cannot join a string and a float; without str() it gives a TypeError", "To round the total"],
            answer: 0,
            explain: 'Without str(), "Total: " + 594.0 gives a TypeError.',
            hint: "Look at the type label on total.",
            proof: '[data-proof="vars"]',
          },
        ]}
      />
    </>
  );
}
