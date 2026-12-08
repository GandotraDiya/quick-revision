import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, intCheck, type MFrame } from "./mrKit";
import { flt, func, int, repr, str, type PyV } from "./mrPy";

/* ------------------------------------------------------------------ parameter slots */

type How = "pos" | "kw" | "default";
type Slot = { name: string; dflt?: string; value?: string; how?: How };
type SlotState = { call: string; slots: Slot[] };

const HOW_TEXT: Record<How, string> = { pos: "by position", kw: "by name", default: "default used" };

function Slots({ state }: { state: SlotState }) {
  return (
    <div className="dz-box is-main" data-proof="slots">
      <p className="dz-label">{state.call ? `Call: ${state.call}` : "Parameters"}</p>
      <ol className="mr-slots">
        {state.slots.map((slot, i) => (
          <li key={slot.name} className={`mr-slot${slot.how ? ` is-${slot.how}` : ""}`}>
            <span className="mr-slot-name">
              {i + 1}. {slot.name}
              {slot.dflt != null ? <em>={slot.dflt}</em> : null}
            </span>
            <b key={`${slot.value}-${slot.how}`}>{slot.value ?? "·"}</b>
            <small>{slot.how ? HOW_TEXT[slot.how] : slot.dflt != null ? "has a default" : "must be given"}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}

type Arg = { kw?: string; value: PyV };

/** Fills the slots the way Python does: positional values left to right, then keywords by name, then defaults. */
function fill(params: { name: string; dflt?: PyV }[], args: Arg[]) {
  const got: (PyV | undefined)[] = params.map(() => undefined);
  const how: (How | undefined)[] = params.map(() => undefined);
  const order: number[] = [];
  args.forEach((arg, k) => {
    const i = arg.kw ? params.findIndex((p) => p.name === arg.kw) : k;
    got[i] = arg.value;
    how[i] = arg.kw ? "kw" : "pos";
    order.push(i);
  });
  params.forEach((p, i) => {
    if (got[i] === undefined && p.dflt) {
      got[i] = p.dflt;
      how[i] = "default";
    }
  });
  return { got: got as PyV[], how: how as How[], order };
}

function addCall(r: Run<SlotState>, line: number, call: string, params: { name: string; dflt?: PyV }[], args: Arg[]) {
  const empty: Slot[] = params.map((p) => ({ name: p.name, dflt: p.dflt ? repr(p.dflt) : undefined }));
  r.step(line, `${call} is called.`, undefined, { call, slots: empty });
  const { got, how, order } = fill(params, args);
  const shown: Slot[] = empty.map((s) => ({ ...s }));
  order.forEach((i, k) => {
    shown[i] = { ...shown[i], value: repr(got[i]), how: how[i] };
    const arg = args[k];
    r.step(line, arg.kw ? `${arg.kw}=${repr(arg.value)} jumps straight to the slot named ${arg.kw}.` : `Value ${k + 1}, ${repr(arg.value)}, goes into slot ${i + 1}: ${params[i].name}.`, arg.kw ? "Keyword arguments are matched by name, so their order does not matter." : k === 0 ? "Positional arguments are matched by their order, left to right." : undefined, { call, slots: shown.map((s) => ({ ...s })) });
  });
  const defaults = params.map((_, i) => i).filter((i) => how[i] === "default");
  if (defaults.length) {
    defaults.forEach((i) => (shown[i] = { ...shown[i], value: repr(got[i]), how: "default" }));
    r.step(line, `${defaults.map((i) => params[i].name).join(" and ")} ${defaults.length > 1 ? "were" : "was"} left out, so the default${defaults.length > 1 ? "s are" : " is"} used.`, "Default arguments have a value in the def line.", { call, slots: shown.map((s) => ({ ...s })) });
  }
  return got;
}

/* ================================================================= 1. greet(): positional, keyword, default */

type GreetMode = "ok" | "bad";

function greetFrames(name: string, mode: GreetMode): MFrame<SlotState>[] {
  const params = [{ name: "name" }, { name: "msg", dflt: str("Hello") }];
  const base: SlotState = { call: "", slots: params.map((p) => ({ name: p.name, dflt: p.dflt ? repr(p.dflt) : undefined })) };
  const r = new Run<SlotState>(base);
  if (mode === "bad") {
    r.fail("SyntaxError: non-default argument follows default argument");
    r.step(0, "def greet(msg=\"Hello\", name): Python refuses this definition.", "Positional values fill from left to right. With a default first, a single value could belong to either parameter, so defaults must come last.", { call: "", slots: [{ name: "msg", dflt: "'Hello'" }, { name: "name" }] });
    return r.frames;
  }
  r.set("greet", func("greet"));
  r.step(0, "def greet(name, msg=\"Hello\"): two slots; msg has a default.", undefined, base);
  const run = (line: number, call: string, args: Arg[]) => {
    const got = addCall(r, line, call, params, args);
    r.set("name (inside)", got[0], { tone: "alt" });
    r.set("msg (inside)", got[1], { tone: "alt" });
    const msg = (got[1] as { v: string }).v;
    const who = (got[0] as { v: string }).v;
    r.print([`${msg},`, who]);
    r.step(1, `print(msg + ",", name) → ${msg}, ${who}`, undefined, r.state);
    r.del("name (inside)");
    r.del("msg (inside)");
  };
  run(3, `greet("${name}")`, [{ value: str(name) }]);
  run(4, `greet("${name}", "Hi")`, [{ value: str(name) }, { value: str("Hi") }]);
  run(5, 'greet(msg="Welcome", name="Anita")', [{ kw: "msg", value: str("Welcome") }, { kw: "name", value: str("Anita") }]);
  return r.frames;
}

export function MrArgKindsDemo() {
  const [name, setName] = useState("Ravi");
  const [mode, setMode] = useState<GreetMode>("ok");
  const frames = useMemo(() => greetFrames(name, mode), [name, mode]);
  const code =
    mode === "bad"
      ? `def greet(msg="Hello", name):\n    print(msg + ",", name)\n\ngreet("${name}")\ngreet("${name}", "Hi")\ngreet(msg="Welcome", name="Anita")`
      : `def greet(name, msg="Hello"):\n    print(msg + ",", name)\n\ngreet("${name}")\ngreet("${name}", "Hi")\ngreet(msg="Welcome", name="Anita")`;
  return (
    <MrDemo
      topicId="mrargs"
      conceptId="mr-arg-kinds"
      title="Filling the parameter slots: by order, by name, or by default"
      caption="Each call fills the two slots. Positional values go left to right (teal), keyword values jump to their named slot (blue), and a slot left empty takes its default (faded amber). Switch the def line to see why defaults must come last."
      idea={{ idea: "Positional → by order. Keyword → by name. Default → used when left out.", remember: "Parameters with defaults must come after those without." }}
      code={code}
      frames={frames}
      runKey={`${name}|${mode}`}
      isDefault={name === "Ravi" && mode === "ok"}
      headline={mode === "ok" ? "def greet(name, msg=\"Hello\")" : "def greet(msg=\"Hello\", name)"}
      render={(f) => <Slots state={f.state} />}
      controls={
        <>
          <MrModes label="def line" value={mode} onChange={setMode} options={[{ value: "ok", label: "(name, msg=\"Hello\")" }, { value: "bad", label: "(msg=\"Hello\", name)" }]} />
          <TryOwn label="Name in the first two calls" value={name} onValue={setName} maxLength={12} check={(t) => (/^[A-Za-z][A-Za-z ]{0,11}$/.test(t) ? null : "Use letters only, like Ravi.")} examples={[{ value: "Ravi" }, { value: "Meena" }]} />
        </>
      }
      predict={{ context: "def greet(name, msg=\"Hello\"): print(msg + \",\", name)", question: "What does greet(msg=\"Welcome\", name=\"Anita\") print?", options: ["Welcome, Anita", "Anita, Welcome", "Hello, Anita", "Error"], answer: 0, explain: "Keyword arguments go to the named slots, whatever their order." }}
      challenges={[
        { kind: "choice", context: "def greet(name, msg=\"Hello\"): print(msg + \",\", name)", prompt: "What does greet(\"Ravi\", \"Hi\") print?", options: ["Hi, Ravi", "Hello, Ravi", "Ravi, Hi", "Hi Ravi"], answer: 0, explain: "Two positional values: name = \"Ravi\", msg = \"Hi\"." },
        { kind: "choice", context: "def greet(name, msg=\"Hello\"): print(msg + \",\", name)", prompt: "Which call uses the default for msg?", options: ["greet(\"Ravi\")", "greet(\"Ravi\", \"Hi\")", "greet(msg=\"Hi\", name=\"Ravi\")", "None of them"], answer: 0, explain: "Only greet(\"Ravi\") leaves msg out." },
        { kind: "choice", prompt: "Why is def f(a=1, b): an error?", options: ["A non-default argument follows a default argument", "a=1 is not allowed", "b needs a type", "Functions need three parameters"], answer: 0, explain: "With positional values filled left to right, Python could not tell which parameter one value belongs to." },
      ]}
    />
  );
}

/* ================================================================= 2. calc_interest (Set 1 Q7) */

function interestFrames(p: number): MFrame<SlotState>[] {
  const params = [{ name: "principal" }, { name: "rate", dflt: int(5) }, { name: "years", dflt: int(1) }];
  const base: SlotState = { call: "", slots: params.map((x) => ({ name: x.name, dflt: x.dflt ? repr(x.dflt) : undefined })) };
  const r = new Run<SlotState>(base);
  r.set("calc_interest", func("calc_interest"));
  r.step(0, "def calc_interest(principal, rate=5, years=1): rate and years have defaults.", undefined, base);
  const run = (line: number, call: string, args: Arg[]) => {
    const got = addCall(r, line, call, params, args);
    const [P, R, T] = got.map((g) => (g as { v: number }).v);
    const result = (P * R * T) / 100;
    r.step(1, `return ${P} * ${R} * ${T} / 100 = ${repr(flt(result))}`, "/ always gives a float, so the answer ends in .0 even when it is whole.", r.state);
    r.print([flt(result)]);
    r.step(line, `print → ${repr(flt(result))}`, undefined, r.state);
  };
  run(3, `calc_interest(${p})`, [{ value: int(p) }]);
  run(4, `calc_interest(${p}, 8, 2)`, [{ value: int(p) }, { value: int(8) }, { value: int(2) }]);
  run(5, `calc_interest(years=2, principal=${p}, rate=8)`, [{ kw: "years", value: int(2) }, { kw: "principal", value: int(p) }, { kw: "rate", value: int(8) }]);
  return r.frames;
}

export function MrInterestDemo() {
  const [text, setText] = useState("10000");
  const p = Number(text);
  const frames = useMemo(() => interestFrames(p), [p]);
  return (
    <MrDemo
      topicId="mrargs"
      conceptId="mr-arg-interest"
      title="calc_interest: three calls, three ways to fill the slots"
      caption="Call (a) fills only principal, so rate and years take their defaults. Call (b) fills all three by position. Call (c) uses keywords in a different order: each value jumps to its named slot, and the answer is the same as (b)."
      idea={{ idea: "Defaults fill what the caller leaves out; keywords can come in any order.", remember: "500.0, 1600.0, 1600.0." }}
      code={`def calc_interest(principal, rate=5, years=1):\n    return principal * rate * years / 100\n\nprint(calc_interest(${p}))\nprint(calc_interest(${p}, 8, 2))\nprint(calc_interest(years=2, principal=${p}, rate=8))`}
      frames={frames}
      runKey={text}
      isDefault={p === 10000}
      headline={`principal = ${p}`}
      render={(f) => <Slots state={f.state} />}
      controls={<TryOwn label="principal" value={text} onValue={setText} inputMode="numeric" maxLength={6} check={intCheck(1, 999999, "the principal")} examples={[{ value: "10000", label: "10000 (exam)" }, { value: "2500" }]} />}
      predict={{ context: "def calc_interest(principal, rate=5, years=1): return principal * rate * years / 100. Calls: (a) calc_interest(10000), (b) calc_interest(10000, 8, 2), (c) calc_interest(years=2, principal=10000, rate=8).", question: "What does print(calc_interest(10000)) show?", options: ["500.0", "500", "1600.0", "50000.0"], answer: 0, explain: "rate = 5 and years = 1 are defaults: 10000 × 5 × 1 / 100 = 500.0." }}
      challenges={[
        { kind: "choice", context: "def calc_interest(principal, rate=5, years=1): return principal * rate * years / 100. Calls: (a) calc_interest(10000), (b) calc_interest(10000, 8, 2), (c) calc_interest(years=2, principal=10000, rate=8).", prompt: "Why do calls (b) and (c) give the same answer?", options: ["Both set principal = 10000, rate = 8, years = 2", "Keywords are ignored", "Defaults are used in both", "They don't"], answer: 0, explain: "The keyword call sends each value to its named slot, so the slots match call (b)." },
        { kind: "choice", context: "def calc_interest(principal, rate=5, years=1): return principal * rate * years / 100. Calls: (a) calc_interest(10000), (b) calc_interest(10000, 8, 2), (c) calc_interest(years=2, principal=10000, rate=8).", prompt: "What does calc_interest(10000, 8) return?", options: ["800.0", "1600.0", "500.0", "80.0"], answer: 0, explain: "years takes its default 1: 10000 × 8 × 1 / 100 = 800.0." },
        { kind: "choice", context: "def calc_interest(principal, rate=5, years=1): return principal * rate * years / 100. Calls: (a) calc_interest(10000), (b) calc_interest(10000, 8, 2), (c) calc_interest(years=2, principal=10000, rate=8).", prompt: "Why does the output end in .0?", options: ["/ always gives a float", "principal is a float", "print adds .0", "rate is 5"], answer: 0, explain: "True division / returns a float even for whole results." },
      ]}
    />
  );
}
