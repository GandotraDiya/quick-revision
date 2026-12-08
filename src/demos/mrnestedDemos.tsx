import { useMemo, useState, type CSSProperties } from "react";
import { MrDemo, MrModes, Run, type MFrame } from "./mrKit";
import { int } from "./mrPy";

/* ================================================================= 1. How a nested loop runs */

type GridState = { i: number; j: number; count: number };
type RunsMode = "pairs" | "table";

function runsProgram(mode: RunsMode, n: number, m: number) {
  return mode === "pairs"
    ? `for i in range(1, ${n + 1}):\n    for j in range(1, ${m + 1}):\n        print(i, j)`
    : `for i in range(1, ${n + 1}):\n    for j in range(1, ${m + 1}):\n        print(i * j, end=" ")\n    print()`;
}

function runsFrames(mode: RunsMode, n: number, m: number): MFrame<GridState>[] {
  const r = new Run<GridState>({ i: 0, j: 0, count: 0 });
  r.step(-1, `The outer loop will run ${n} times and the inner loop ${m} times for each outer pass.`, `range(1, ${n + 1}) gives 1 … ${n}: it stops before ${n + 1}.`);
  let count = 0;
  for (let i = 1; i <= n; i++) {
    r.set("i", int(i));
    r.del("j");
    r.step(0, `Outer pass ${i}: i = ${i}. The inner loop now starts again from j = 1.`, i > 1 ? "The inner loop finished completely on the last pass, so it restarts for the new i." : undefined, { i, j: 0, count });
    for (let j = 1; j <= m; j++) {
      r.set("j", int(j));
      count++;
      if (mode === "pairs") {
        r.print([i, j]);
        r.step([1, 2], `j = ${j}: print(i, j) shows ${i} ${j}. Inner body run ${count} of ${n * m}.`, undefined, { i, j, count });
      } else {
        r.print([i * j], " ", " ");
        r.step([1, 2], `j = ${j}: i * j = ${i} × ${j} = ${i * j}, printed with end=" " so the row continues.`, undefined, { i, j, count });
      }
    }
    if (mode === "table") {
      r.print([]);
      r.step(3, `Inner loop done for i = ${i}: print() moves to a new line.`, "print() is inside the outer loop but after the inner loop, so it runs once per row.", { i, j: m, count });
    }
  }
  r.step(-1, `Done: the inner body ran ${n} × ${m} = ${n * m} times.`, "For every one of the outer passes, the inner loop ran completely.", { i: n + 1, j: 0, count });
  return r.frames;
}

function NestGrid({ n, m, state, mode }: { n: number; m: number; state: GridState; mode: RunsMode }) {
  const style: CSSProperties = { gridTemplateColumns: `64px repeat(${m}, minmax(0, 44px))` };
  return (
    <div className="dz-box is-main" data-proof="grid">
      <p className="dz-label">Rows = outer loop (i) · columns = inner loop (j)</p>
      <div className="mr-grid" style={style} role="img" aria-label={`${n} rows by ${m} columns; ${state.count} inner runs so far`}>
        <span className="mr-gcell is-row">i \ j</span>
        {Array.from({ length: m }, (_, c) => (
          <span key={`h${c}`} className="mr-gcell is-row">
            {c + 1}
          </span>
        ))}
        {Array.from({ length: n }, (_, row) => {
          const i = row + 1;
          return [
            <span key={`r${i}`} className={`mr-gcell is-row`}>
              {i === state.i ? <b style={{ color: "var(--look)" }}>i = {i}</b> : i}
            </span>,
            ...Array.from({ length: m }, (_, c) => {
              const j = c + 1;
              const done = i < state.i || (i === state.i && j < state.j);
              const now = i === state.i && j === state.j;
              return (
                <span key={`${i}-${j}`} className={`mr-gcell${now ? " is-now" : done ? " is-done" : ""}`}>
                  {done || now ? (mode === "table" ? i * j : "✓") : ""}
                </span>
              );
            }),
          ];
        })}
      </div>
      <p className="mr-count">
        <span>
          inner runs: <b>{state.count}</b>
        </span>
        <span>
          total: {n} × {m} = <b>{n * m}</b>
        </span>
      </p>
    </div>
  );
}

export function NestRunsDemo() {
  const [mode, setMode] = useState<RunsMode>("table");
  const [n, setN] = useState(3);
  const [m, setM] = useState(2);
  const frames = useMemo(() => runsFrames(mode, n, m), [mode, n, m]);
  const code = runsProgram(mode, n, m);
  const pick = (a: number, b: number) => {
    setN(a);
    setM(b);
  };
  return (
    <MrDemo
      topicId="mrnested"
      conceptId="mr-nest-runs"
      title="Nested loops: the inner loop runs fully for every outer pass"
      caption="Each row is one pass of the outer loop. The inner loop fills that row cell by cell, then starts again on the next row. The counter shows why the inner body runs n × m times."
      idea={{ idea: "For every single pass of the outer loop, the inner loop runs completely from start to end.", remember: "Outer n times, inner m times → the inner body runs n × m times." }}
      code={code}
      frames={frames}
      runKey={`${mode}-${n}-${m}`}
      isDefault={mode === "table" && n === 3 && m === 2}
      headline={`outer ${n} × inner ${m}`}
      render={(f) => <NestGrid n={n} m={m} state={f.state} mode={mode} />}
      controls={
        <>
          <MrModes
            label="Program"
            value={mode}
            onChange={setMode}
            options={[
              { value: "table", label: "print(i * j, end=\" \")" },
              { value: "pairs", label: "print(i, j)" },
            ]}
          />
          <div className="dz-sliders">
            <label className="dz-slider">
              <span>outer n</span>
              <input type="range" min={1} max={5} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Outer loop count n" />
              <b>{n}</b>
            </label>
            <label className="dz-slider">
              <span>inner m</span>
              <input type="range" min={1} max={5} value={m} onChange={(e) => setM(Number(e.target.value))} aria-label="Inner loop count m" />
              <b>{m}</b>
            </label>
          </div>
          <div className="try-chips" role="group" aria-label="Examples">
            <button type="button" className={n === 3 && m === 2 ? "try-chip is-on" : "try-chip"} aria-pressed={n === 3 && m === 2} onClick={() => pick(3, 2)}>
              range(1, 4) × range(1, 3)
            </button>
            <button type="button" className={n === 4 && m === 4 ? "try-chip is-on" : "try-chip"} aria-pressed={n === 4 && m === 4} onClick={() => pick(4, 4)}>
              4 × 4
            </button>
          </div>
        </>
      }
      predict={{ context: "Program: for i in range(1, 4): → for j in range(1, 3): print(i * j, end=\" \") → after the inner loop, print() moves to a new line.", question: "What does the last line of output show?", options: ["3 6 ", "2 4 ", "3 2 ", "6 "], answer: 0, explain: "The last outer pass is i = 3: j takes 1 and 2, so 3 × 1 = 3 and 3 × 2 = 6, each followed by a space (end=\" \")." }}
      challenges={[
        { kind: "choice", prompt: "for i in range(1, 4): for j in range(1, 3): print(i, j). How many lines are printed?", options: ["6", "5", "12", "3"], answer: 0, explain: "range(1, 4) gives 3 values and range(1, 3) gives 2, so 3 × 2 = 6 prints, each on its own line." },
        { kind: "choice", prompt: "Where must print() go so that each i gets its own row?", options: ["After the inner loop, inside the outer loop", "Inside the inner loop", "After the outer loop", "Before the outer loop"], answer: 0, explain: "It must run once per outer pass, after the inner loop has printed the whole row." },
        { kind: "choice", prompt: "What does print(i * j, end=\" \") do after printing the value?", options: ["Prints a space and stays on the same line", "Moves to a new line", "Prints nothing more", "Ends the loop"], answer: 0, explain: "end=\" \" replaces the usual new line with a space, so the row continues." },
      ]}
    />
  );
}

/* ================================================================= 2. Printing patterns */

type PatMode = "numbers" | "stars";

function patternProgram(mode: PatMode, n: number) {
  return mode === "numbers"
    ? `for i in range(1, ${n + 1}):\n    for j in range(1, i + 1):\n        print(j, end=" ")\n    print()`
    : `n = ${n}\nfor i in range(1, n + 1):\n    for s in range(n - i):\n        print(" ", end="")\n    for j in range(i):\n        print("*", end="")\n    print()`;
}

function patternFrames(mode: PatMode, n: number): MFrame<null>[] {
  const r = new Run<null>(null);
  if (mode === "numbers") {
    for (let i = 1; i <= n; i++) {
      r.set("i", int(i));
      r.del("j");
      r.step(0, `Row ${i}: i = ${i}, so this row will print 1 to ${i}.`, `range(1, i + 1) = range(1, ${i + 1}) stops before ${i + 1}, so the last number is ${i}.`);
      for (let j = 1; j <= i; j++) {
        r.set("j", int(j));
        r.print([j], " ", " ");
        r.step([1, 2], `j = ${j}: print ${j} and a space (end=" ").`);
      }
      r.print([]);
      r.step(3, `Row ${i} done: print() starts the next row.`);
    }
    r.step(-1, `Done: ${n} rows, row i has the numbers 1 to i.`, "The faint dots are the spaces from end=\" \": each row ends with one.");
    return r.frames;
  }
  r.set("n", int(n));
  r.step(0, `n = ${n}: there will be ${n} rows.`);
  for (let i = 1; i <= n; i++) {
    r.set("i", int(i));
    r.del("s");
    r.del("j");
    r.step(1, `Row ${i}: ${n} − ${i} = ${n - i} spaces, then ${i} star${i > 1 ? "s" : ""}.`, "The spaces push the stars to the right, so every row ends in the same column.");
    for (let s = 0; s < n - i; s++) {
      r.set("s", int(s));
      r.write(" ");
      r.step([2, 3], `s = ${s}: print a space (shown as a faint dot).`);
    }
    for (let j = 0; j < i; j++) {
      r.set("j", int(j));
      r.write("*");
      r.step([4, 5], `j = ${j}: print a star.`);
    }
    r.print([]);
    r.step(6, `Row ${i} done: print() starts the next row.`);
  }
  r.step(-1, `Done: row 1 has ${n - 1} spaces + 1 star … row ${n} has 0 spaces + ${n} stars.`);
  return r.frames;
}

function PatternBoard({ out, mode }: { out: string; mode: PatMode }) {
  const rows = out.split("\n");
  const width = Math.max(1, ...rows.map((row) => row.length));
  const style = { "--cols": width } as CSSProperties;
  const lastRow = rows.length - 1;
  return (
    <div className="dz-box is-main" data-proof="pattern">
      <p className="dz-label">{mode === "numbers" ? "The pattern, character by character" : "The pattern, cell by cell (faint = a space)"}</p>
      <div className="mr-grid" style={style} role="img" aria-label={`Pattern so far: ${rows.filter(Boolean).length} rows`}>
        {rows.flatMap((row, ri) =>
          Array.from({ length: width }, (_, ci) => {
            const ch = row[ci];
            const now = ri === lastRow && ci === row.length - 1;
            if (ch === undefined) return <span key={`${ri}-${ci}`} aria-hidden="true" />;
            return (
              <span key={`${ri}-${ci}`} className={`mr-gcell${ch === " " ? " is-space" : now ? " is-now" : " is-done"}`}>
                {ch === " " ? "·" : ch}
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
}

export function NestPatternDemo() {
  const [mode, setMode] = useState<PatMode>("stars");
  const [n, setN] = useState(5);
  const frames = useMemo(() => patternFrames(mode, n), [mode, n]);
  return (
    <MrDemo
      topicId="mrnested"
      conceptId="mr-nest-pattern"
      title="Patterns: the outer loop picks the row, the inner loop fills it"
      caption="Watch the pattern being printed one character at a time. Spaces show as faint dots so you can count them. Switch between the number pattern (Set 1 Q1(a)) and the right-aligned stars (Set 2 Q1(a))."
      idea={{ idea: "The outer loop decides the row number i. The inner loop prints what goes on that row. print() starts the next row.", remember: "Row i: numbers 1 to i, or n − i spaces then i stars." }}
      code={patternProgram(mode, n)}
      frames={frames}
      runKey={`${mode}-${n}`}
      isDefault={mode === "stars" && n === 5}
      dots
      headline={mode === "numbers" ? `number pattern, ${n} rows` : `right-aligned stars, n = ${n}`}
      render={(f) => <PatternBoard out={f.out} mode={mode} />}
      controls={
        <>
          <MrModes
            label="Pattern"
            value={mode}
            onChange={setMode}
            options={[
              { value: "stars", label: "Right-aligned stars" },
              { value: "numbers", label: "1 / 1 2 / 1 2 3 …" },
            ]}
          />
          <label className="dz-slider">
            <span>rows</span>
            <input type="range" min={1} max={6} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Number of rows" />
            <b>{n}</b>
          </label>
          <div className="try-chips" role="group" aria-label="Examples">
            <button type="button" className={n === 5 ? "try-chip is-on" : "try-chip"} aria-pressed={n === 5} onClick={() => setN(5)}>
              5 rows (exam)
            </button>
            <button type="button" className={n === 3 ? "try-chip is-on" : "try-chip"} aria-pressed={n === 3} onClick={() => setN(3)}>
              3 rows
            </button>
          </div>
        </>
      }
      predict={{ context: "A right-aligned star pattern with n = 5 rows: row 1 has 1 star and row 5 has 5 stars. Spaces before the stars push them right, so every row ends in the same column.", question: "With n = 5, how many spaces come before the stars on row 2?", options: ["3", "2", "4", "1"], answer: 0, explain: "Row i has n − i spaces: 5 − 2 = 3." }}
      challenges={[
        { kind: "choice", prompt: "Which inner loop prints the numbers 1 to i on row i?", options: ["for j in range(1, i + 1)", "for j in range(1, i)", "for j in range(i)", "for j in range(1, 6)"], answer: 0, explain: "range(1, i + 1) stops before i + 1, so it gives 1 to i." },
        { kind: "choice", context: "Right-aligned star pattern, n = 5: row i has i stars, pushed right by spaces so every row ends in the same column. One inner loop prints the spaces with print(\" \", end=\"\"), a second prints the stars with print(\"*\", end=\"\"), then print() ends the row.", prompt: "In the right-aligned pattern with n = 5, what is printed on row 5?", options: ["0 spaces and 5 stars", "5 spaces and 0 stars", "1 space and 4 stars", "4 spaces and 1 star"], answer: 0, explain: "Row i has n − i spaces and i stars: 5 − 5 = 0 spaces, 5 stars." },
        { kind: "choice", context: "Right-aligned star pattern, n = 5: row i has i stars, pushed right by spaces so every row ends in the same column. One inner loop prints the spaces with print(\" \", end=\"\"), a second prints the stars with print(\"*\", end=\"\"), then print() ends the row.", prompt: "Why do the space and star prints use end=\"\"?", options: ["So everything on a row stays on one line", "So each star is on a new line", "To stop the loop", "To print a space after each star"], answer: 0, explain: "end=\"\" stops print() from moving to a new line; print() at the end of the row does that." },
      ]}
    />
  );
}
