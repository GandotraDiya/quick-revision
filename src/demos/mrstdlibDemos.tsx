import { useMemo, useState } from "react";
import { MrDemo, MrModes, Run, type MFrame } from "./mrKit";
import { flt, int, pyModule, repr } from "./mrPy";

/* ================================================================= 1. The Standard Library and math */

type LibMode = "ok" | "forgot";
type Shelf = { on: string | null };

const SHELF: [string, string][] = [
  ["math", "sqrt, pow, pi, ceil, floor"],
  ["random", "randint, choice"],
  ["datetime", "dates and times"],
];

function ShelfView({ on }: Shelf) {
  return (
    <ul className="mr-shelf" data-proof="shelf" aria-label="Standard Library modules">
      {SHELF.map(([name, use]) => (
        <li key={name} className={on === name ? "is-on" : undefined}>
          <b>{name}</b>
          <small>{use}</small>
        </li>
      ))}
    </ul>
  );
}

const pickNum = (v: number) => (Number.isInteger(v) ? int(v) : flt(v));

function libFrames(x: number, c: number, f: number, mode: LibMode): MFrame<Shelf>[] {
  const r = new Run<Shelf>({ on: null });
  if (mode === "forgot") {
    r.fail("NameError: name 'math' is not defined");
    r.step(0, "math.sqrt(…) is used, but math was never imported.", "The Standard Library comes with Python, but a module must still be imported before its names can be used.", { on: null });
    return r.frames;
  }
  r.set("math", pyModule("math"));
  r.step(0, "import math: the math module comes off the shelf. No installation is needed.", "The Standard Library is the set of ready-made modules that comes with Python.", { on: "math" });
  const sq = Math.sqrt(x);
  r.print([flt(sq), Math.ceil(c), Math.floor(f)]);
  r.step(1, `math.sqrt(${x}) = ${repr(flt(sq))}, math.ceil(${repr(pickNum(c))}) = ${Math.ceil(c)}, math.floor(${repr(pickNum(f))}) = ${Math.floor(f)}.`, "sqrt always gives a float. ceil rounds up and floor rounds down to a whole number (int).", { on: "math" });
  return r.frames;
}

export function MrStdLibDemo() {
  const [mode, setMode] = useState<LibMode>("ok");
  const [x, setX] = useState(81);
  const [c, setC] = useState(4.2);
  const [f, setF] = useState(4.8);
  const frames = useMemo(() => libFrames(x, c, f, mode), [x, c, f, mode]);
  const call = `print(math.sqrt(${x}), math.ceil(${repr(pickNum(c))}), math.floor(${repr(pickNum(f))}))`;
  return (
    <MrDemo
      topicId="mrstdlib"
      conceptId="mr-std-lib"
      title="Take a module off the shelf with import"
      caption="The Standard Library is a shelf of ready-made modules. import math takes math off the shelf; then math.sqrt, math.ceil and math.floor can be used. Drag the numbers, or leave out the import to see the error."
      idea={{ idea: "Ready-made modules come with Python; a module is used after importing it.", remember: "math.sqrt(81), math.ceil(4.2), math.floor(4.8) → 9.0 5 4." }}
      code={mode === "ok" ? `import math\n${call}` : call}
      frames={frames}
      runKey={`${x}|${c}|${f}|${mode}`}
      isDefault={mode === "ok" && x === 81 && c === 4.2 && f === 4.8}
      headline={mode === "ok" ? "import math" : "no import"}
      render={(fr) => <ShelfView on={fr.state.on} />}
      controls={
        <>
          <MrModes label="First line" value={mode} onChange={setMode} options={[{ value: "ok", label: "import math" }, { value: "forgot", label: "(no import)" }]} />
          <div className="dz-sliders">
            <label className="dz-slider">
              <span>sqrt</span>
              <input type="range" min={0} max={169} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Number for sqrt" />
              <b>{x}</b>
            </label>
            <label className="dz-slider">
              <span>ceil</span>
              <input type="range" min={-50} max={50} value={Math.round(c * 10)} onChange={(e) => setC(Number(e.target.value) / 10)} aria-label="Number for ceil" />
              <b>{repr(pickNum(c))}</b>
            </label>
            <label className="dz-slider">
              <span>floor</span>
              <input type="range" min={-50} max={50} value={Math.round(f * 10)} onChange={(e) => setF(Number(e.target.value) / 10)} aria-label="Number for floor" />
              <b>{repr(pickNum(f))}</b>
            </label>
          </div>
        </>
      }
      predict={{ question: "What does print(math.sqrt(81), math.ceil(4.2), math.floor(4.8)) show?", options: ["9.0 5 4", "9 4 5", "9.0 4 4", "9 5 5"], answer: 0, explain: "sqrt gives a float; ceil rounds 4.2 up to 5; floor rounds 4.8 down to 4." }}
      challenges={[
        { kind: "choice", prompt: "Which module would you use for random numbers?", options: ["random", "math", "datetime", "sys"], answer: 0, explain: "random gives randint and choice." },
        { kind: "choice", prompt: "What does math.floor(-2.5) give?", options: ["-3", "-2", "-2.5", "3"], answer: 0, explain: "floor rounds down, towards minus infinity." },
        { kind: "choice", prompt: "Do Standard Library modules need to be installed?", options: ["No: they come with Python, but must be imported", "Yes, with pip", "No, and no import is needed", "Only math"], answer: 0, explain: "They are ready-made, but a module is used after importing it." },
      ]}
    />
  );
}

/* ================================================================= 2. Three ways of importing (Set 2 Q7) */

type Door = "import" | "from" | "as" | null;

function Doors({ on }: { on: Door }) {
  const doors: [Exclude<Door, null>, string, string][] = [
    ["import", "import math", "math.sqrt(25)"],
    ["from", "from math import pi", "pi"],
    ["as", "import math as m", "m.pow(2, 3)"],
  ];
  return (
    <ol className="mr-doors" data-proof="doors">
      {doors.map(([key, line, use]) => (
        <li key={key} className={on === key ? "is-on" : undefined}>
          <code>{line}</code>
          <span aria-hidden="true">↓</span>
          <b>{use}</b>
        </li>
      ))}
    </ol>
  );
}

const IMPORT_CODE = (r: number) => `import math\nfrom math import pi\nimport math as m\n\nprint(math.sqrt(25))\nprint(pi)\nprint(m.pow(2, 3))\n\nr = ${r}\narea = round(math.pi * r ** 2, 2)\nprint("Area of circle:", area)\nprint("Square root of 144:", math.sqrt(144))`;

function importFrames(rad: number): MFrame<{ door: Door }>[] {
  const r = new Run<{ door: Door }>({ door: null });
  r.set("math", pyModule("math"), { ref: 1 });
  r.step(0, "import math: the whole module. Its names are written with math. in front.", undefined, { door: "import" });
  r.set("pi", flt(Math.PI));
  r.step(1, "from math import pi: only pi is brought in, and it is used directly.", undefined, { door: "from" });
  r.set("m", pyModule("math"), { ref: 1 });
  r.step(2, "import math as m: the same module under a short name.", "math and m are two names for one module object.", { door: "as" });
  r.print([flt(5)]);
  r.step(4, "math.sqrt(25) → 5.0", undefined, { door: "import" });
  r.print([flt(Math.PI)]);
  r.step(5, "pi → 3.141592653589793", undefined, { door: "from" });
  r.print([flt(8)]);
  r.step(6, "m.pow(2, 3) → 8.0 (pow from math gives a float).", undefined, { door: "as" });
  r.set("r", int(rad));
  r.step(8, `r = ${rad}`, undefined, { door: null });
  const exact = Math.PI * rad ** 2;
  const area = Number(exact.toFixed(2));
  r.set("area", flt(area), { tone: "ok" });
  r.step(9, `math.pi × ${rad}² = ${exact}; round(…, 2) → ${repr(flt(area))}.`, "round(x, 2) keeps 2 decimal places.", { door: "import" });
  r.print(["Area of circle:", flt(area)]);
  r.step(10, `Area of circle: ${repr(flt(area))}`, undefined, { door: null });
  r.print(["Square root of 144:", flt(12)]);
  r.step(11, "math.sqrt(144) → 12.0", "sqrt always returns a float.", { door: "import" });
  return r.frames;
}

export function MrImportDemo() {
  const [rad, setRad] = useState(7);
  const frames = useMemo(() => importFrames(rad), [rad]);
  const area = Number((Math.PI * rad ** 2).toFixed(2));
  return (
    <MrDemo
      topicId="mrstdlib"
      conceptId="mr-std-import"
      title="Three doors into the math module"
      caption="Each import form is a door, and each door decides how you write the name afterwards: math.sqrt, just pi, or m.pow. Then the program uses math for the circle's area: drag the radius and watch round(…, 2) at work."
      idea={{ idea: "The three import forms differ only in how the names are written afterwards.", remember: "r = 7 → Area of circle: 153.94; Square root of 144: 12.0." }}
      code={IMPORT_CODE(rad)}
      frames={frames}
      runKey={String(rad)}
      isDefault={rad === 7}
      headline={`r = ${rad}`}
      render={(f) => <Doors on={f.state.door} />}
      controls={
        <>
          <label className="dz-slider">
            <span>radius r</span>
            <input type="range" min={1} max={20} value={rad} onChange={(e) => setRad(Number(e.target.value))} aria-label="Radius" />
            <b>{rad}</b>
          </label>
          <p className="dz-note-line">
            round(math.pi * {rad} ** 2, 2) = <b>{repr(flt(area))}</b>
          </p>
        </>
      }
      predict={{ context: "import math → r = 7 → area = round(math.pi * r ** 2, 2) → print(\"Area of circle:\", area)", question: "For r = 7, what is the area printed?", options: ["153.94", "153.938", "154.0", "43.98"], answer: 0, explain: "π × 49 = 153.938…, rounded to 2 decimals is 153.94." }}
      challenges={[
        { kind: "choice", prompt: "After import math as m, which call works?", options: ["m.sqrt(16)", "sqrt(16)", "math as m.sqrt(16)", "m(sqrt, 16)"], answer: 0, explain: "The alias m stands for the module." },
        { kind: "choice", prompt: "After only from math import pi, what does math.sqrt(4) give?", options: ["NameError: name 'math' is not defined", "2.0", "2", "pi"], answer: 0, explain: "from … import brings in only pi, not the name math." },
        { kind: "choice", context: "import math as m", prompt: "What does print(m.pow(2, 3)) show?", options: ["8.0", "8", "6", "9"], answer: 0, explain: "math.pow always returns a float." },
      ]}
    />
  );
}
