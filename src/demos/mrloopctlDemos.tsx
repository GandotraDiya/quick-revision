import { useMemo, useState } from "react";
import { MrDemo, MrModes, Run, type MFrame } from "./mrKit";
import { int } from "./mrPy";

/* ------------------------------------------------------------------ a number track */

type Mark = "wait" | "now" | "printed" | "skipped" | "stopped" | "never" | "ran";
type TrackState = { marks: Mark[] };

const MARK_TEXT: Record<Mark, string> = { wait: "", now: "now", printed: "printed", skipped: "skipped", stopped: "break", never: "not reached", ran: "no action" };
const MARK_TONE: Record<Mark, string> = { wait: "plain", now: "look", printed: "ok", skipped: "alt", stopped: "bad", never: "faint", ran: "main" };

function Track({ from, marks, label }: { from: number; marks: Mark[]; label: string }) {
  return (
    <div className="dz-box is-main" data-proof="track">
      <p className="dz-label">{label}</p>
      <ol className="mr-cells" role="img" aria-label={marks.map((m, i) => `${from + i}: ${MARK_TEXT[m] || "waiting"}`).join(", ")}>
        {marks.map((mark, i) => (
          <li key={i} className={`mr-cell is-${MARK_TONE[mark]}`}>
            <b>
              {mark === "skipped" ? "↷ " : mark === "stopped" ? "⛔ " : ""}
              {from + i}
            </b>
            <small>{MARK_TEXT[mark] || " "}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ================================================================= 1. break, continue and pass */

type Ctl = "break" | "continue" | "pass";

function ctlProgram(mode: Ctl, k: number) {
  if (mode === "break") return `for n in range(1, 6):\n    if n == ${k}:\n        break\n    print("break demo:", n)`;
  if (mode === "continue") return `for n in range(1, 6):\n    if n == ${k}:\n        continue\n    print("continue demo:", n)`;
  return 'for n in range(1, 3):\n    pass\nprint("pass demo: loop ran with no action")';
}

function ctlFrames(mode: Ctl, k: number): MFrame<TrackState>[] {
  if (mode === "pass") {
    const marks: Mark[] = ["wait", "wait"];
    const r = new Run<TrackState>({ marks: [...marks] });
    for (let n = 1; n <= 2; n++) {
      r.set("n", int(n));
      marks[n - 1] = "now";
      r.step(0, `n = ${n}.`, undefined, { marks: [...marks] });
      marks[n - 1] = "ran";
      r.step(1, "pass: nothing happens.", "The loop body cannot be empty in Python, so pass fills the place without doing anything.", { marks: [...marks] });
    }
    r.print(["pass demo: loop ran with no action"]);
    r.step(2, "The loop is over: the print after it runs.", undefined, { marks: [...marks] });
    return r.frames;
  }
  const marks: Mark[] = Array(5).fill("wait");
  const r = new Run<TrackState>({ marks: [...marks] });
  for (let n = 1; n <= 5; n++) {
    r.set("n", int(n));
    marks[n - 1] = "now";
    r.step(0, `n = ${n}.`, undefined, { marks: [...marks] });
    if (n === k) {
      r.step(1, `n == ${k} is True.`, undefined, { marks: [...marks] });
      if (mode === "break") {
        marks[n - 1] = "stopped";
        for (let m = n + 1; m <= 5; m++) marks[m - 1] = "never";
        r.step(2, `break: the whole loop ends at n = ${n}.`, "break jumps to the first statement after the loop, so the loop does not run again.", { marks: [...marks] });
        break;
      }
      marks[n - 1] = "skipped";
      r.step(2, `continue: the print is skipped for n = ${n}; go to the next value.`, "continue ends only this pass. The loop itself keeps going.", { marks: [...marks] });
      continue;
    }
    r.step(1, `n == ${k} is False.`, undefined, { marks: [...marks] });
    r.print([`${mode} demo:`, n]);
    marks[n - 1] = "printed";
    r.step(3, `print → ${mode} demo: ${n}`, undefined, { marks: [...marks] });
  }
  const printed = marks.filter((m) => m === "printed").length;
  r.step(-1, mode === "break" ? `Loop over: ${printed} line${printed === 1 ? "" : "s"} printed, then break stopped it.` : `Loop over: ${printed} lines printed, only n = ${k} was skipped.`, undefined, { marks: [...marks] });
  return r.frames;
}

export function LoopCtlDemo() {
  const [mode, setMode] = useState<Ctl>("break");
  const [kRaw, setK] = useState(4);
  const k = kRaw;
  const frames = useMemo(() => ctlFrames(mode, k), [mode, k]);
  const pickMode = (m: Ctl) => {
    setMode(m);
    setK(m === "continue" ? 3 : 4);
  };
  return (
    <MrDemo
      topicId="mrloopctl"
      conceptId="mr-ctl-three"
      title="break, continue and pass on a number track"
      caption="The loop walks along the track. Green = printed. With break the loop hits a barrier and everything after it is never reached. With continue the loop hops over one value and carries on. pass does nothing at all."
      idea={{ idea: "break leaves the loop; continue leaves only this pass; pass does nothing.", remember: "After break the loop never runs again. After continue it runs again with the next value." }}
      code={ctlProgram(mode, k)}
      frames={frames}
      runKey={`${mode}-${k}`}
      isDefault={mode === "break" && k === 4}
      headline={mode === "pass" ? "for n in range(1, 3): pass" : `${mode} when n == ${k}`}
      render={(f) => <Track from={1} marks={f.state.marks} label={mode === "pass" ? "n = 1, 2" : "n = 1 … 5"} />}
      controls={
        <>
          <MrModes
            label="Statement"
            value={mode}
            onChange={pickMode}
            options={[
              { value: "break", label: "break" },
              { value: "continue", label: "continue" },
              { value: "pass", label: "pass" },
            ]}
          />
          {mode !== "pass" ? (
            <label className="dz-slider">
              <span>n ==</span>
              <input type="range" min={1} max={5} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="The value of n that triggers the statement" />
              <b>{k}</b>
            </label>
          ) : null}
        </>
      }
      predict={{ context: "Program: for n in range(1, 6): → if n == 4: break → print(\"break demo:\", n). The if test comes before the print, inside the loop.", question: "With break when n == 4, how many lines are printed?", options: ["3", "4", "5", "1"], answer: 0, explain: "n = 1, 2, 3 are printed; at 4 break ends the loop before the print." }}
      challenges={[
        { kind: "choice", prompt: "for n in range(1, 6): if n == 3: continue; print(n). Which numbers are printed?", options: ["1 2 4 5", "1 2", "1 2 3", "3"], answer: 0, explain: "continue skips only n = 3; the loop goes on with 4 and 5." },
        { kind: "choice", prompt: "After break, where does control go?", options: ["The first statement after the loop", "The next value of the loop", "The start of the loop", "Nowhere: the program ends"], answer: 0, explain: "break ends the whole loop, so the program carries on after it." },
        { kind: "choice", prompt: "Which statement is a placeholder that does nothing?", options: ["pass", "break", "continue", "print()"], answer: 0, explain: "pass is used where Python needs a statement but no action is wanted." },
      ]}
    />
  );
}

/* ================================================================= 2. Tracing continue and break */

const TRACE_CODE = (b: number) => `for i in range(1, 10):\n    if i % 2 == 0:\n        continue\n    if i == ${b}:\n        break\n    print(i, end=" ")`;

function traceFrames(b: number): MFrame<TrackState>[] {
  const marks: Mark[] = Array(9).fill("wait");
  const r = new Run<TrackState>({ marks: [...marks] });
  for (let i = 1; i <= 9; i++) {
    r.set("i", int(i));
    marks[i - 1] = "now";
    r.step(0, `i = ${i}.`, undefined, { marks: [...marks] });
    if (i % 2 === 0) {
      marks[i - 1] = "skipped";
      r.step([1, 2], `${i} % 2 == 0 is True → continue: ${i} is skipped.`, "continue jumps straight to the next value, so the break test and the print never run for an even number.", { marks: [...marks] });
      continue;
    }
    r.step(1, `${i} % 2 == 0 is False (odd).`, undefined, { marks: [...marks] });
    if (i === b) {
      marks[i - 1] = "stopped";
      for (let m = i + 1; m <= 9; m++) marks[m - 1] = "never";
      r.step([3, 4], `i == ${b} is True → break: the loop stops.`, `${b} is not printed because break comes before print. ${i < 9 ? `${i + 1} … 9 are never reached.` : ""}`, { marks: [...marks] });
      break;
    }
    r.step(3, `i == ${b} is False.`, undefined, { marks: [...marks] });
    r.print([i], " ", " ");
    marks[i - 1] = "printed";
    r.step(5, `print ${i} with a space after it.`, undefined, { marks: [...marks] });
  }
  r.step(-1, `Output: ${r.out.trim() || "(nothing)"}.`, "Even numbers are skipped by continue; the loop stops by break.", { marks: [...marks] });
  return r.frames;
}

export function LoopTraceDemo() {
  const [b, setB] = useState(7);
  const frames = useMemo(() => traceFrames(b), [b]);
  return (
    <MrDemo
      topicId="mrloopctl"
      conceptId="mr-ctl-trace"
      title="Trace it: continue hops over evens, break stops the loop"
      caption="The Set 1 Q1(b) program on a track from 1 to 9. Even numbers hop (continue), the break value is a barrier, and the console builds the output. Change the break value and watch the output change."
      idea={{ idea: "Run the tests in order for each i: the even test first, then the break test, then print.", remember: "The exam program prints 1 3 5 (each followed by a space); 7, 8 and 9 are never reached." }}
      code={TRACE_CODE(b)}
      frames={frames}
      runKey={String(b)}
      isDefault={b === 7}
      headline={`break when i == ${b}`}
      render={(f) => <Track from={1} marks={f.state.marks} label="i = 1 … 9" />}
      controls={
        <>
          <label className="dz-slider">
            <span>break at</span>
            <input type="range" min={1} max={9} value={b} onChange={(e) => setB(Number(e.target.value))} aria-label="Break value" />
            <b>{b}</b>
          </label>
          <div className="try-chips" role="group" aria-label="Examples">
            {[7, 5, 8].map((v) => (
              <button key={v} type="button" className={v === b ? "try-chip is-on" : "try-chip"} aria-pressed={v === b} onClick={() => setB(v)}>
                i == {v}
                {v === 7 ? " (exam)" : ""}
              </button>
            ))}
          </div>
        </>
      }
      predict={{ context: "Exam program: for i in range(1, 10): → if i % 2 == 0: continue → if i == 7: break → print(i, end=\" \"). These three steps run in this order inside the loop.", question: "What does the exam program print?", options: ["1 3 5 ", "1 3 5 7 ", "1 3 5 7 9 ", "2 4 6 "], answer: 0, explain: "Evens are skipped and break stops the loop at 7 before it is printed." }}
      challenges={[
        { kind: "choice", context: "Exam program: for i in range(1, 10): → if i % 2 == 0: continue → if i == 7: break → print(i, end=\" \"). These three steps run in this order inside the loop.", prompt: "If the break test were i == 8 instead of 7, what is printed?", options: ["1 3 5 7 9 ", "1 3 5 7 ", "1 3 5 ", "Nothing"], answer: 0, explain: "8 is even, so continue skips it before the break test runs: break never happens." },
        { kind: "choice", context: "Exam program: for i in range(1, 10): → if i % 2 == 0: continue → if i == 7: break → print(i, end=\" \"). These three steps run in this order inside the loop.", prompt: "Why is 7 not printed in the exam program?", options: ["break runs before print", "7 is even", "continue skips it", "range(1, 10) stops at 6"], answer: 0, explain: "The i == 7 test comes before print, and break ends the loop at once." },
        { kind: "choice", prompt: "What is pass?", options: ["A null statement used as a placeholder", "A statement that skips one pass", "A statement that ends the loop", "A function that prints nothing"], answer: 0, explain: "pass is used where a statement is syntactically required but no action is needed." },
      ]}
    />
  );
}
