import { useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import type { Challenge } from "./genaiPractice";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";
import { Big, NumberBox, StepButtons, StepTable, sup, useSteps } from "./mKit";

/* ----------------------------------------------------------------- maths */

export const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

/** Repeated division by the smallest prime: one row per division. */
export function ladder(n: number) {
  const rows: { p: number; q: number }[] = [];
  let x = n;
  let p = 2;
  while (x > 1) {
    if (x % p === 0) {
      x /= p;
      rows.push({ p, q: x });
    } else p += 1;
  }
  return rows;
}
export function powers(n: number) {
  const map = new Map<number, number>();
  for (const r of ladder(n)) map.set(r.p, (map.get(r.p) ?? 0) + 1);
  return map;
}
export const factorText = (n: number) => [...powers(n)].map(([p, e]) => (e > 1 ? `${p}^${e}` : String(p))).join(" × ") || "1";

export function euclidRows(a0: number, b0: number) {
  const rows: { a: number; b: number; q: number; r: number }[] = [];
  let a = Math.max(a0, b0);
  let b = Math.min(a0, b0);
  while (b > 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    rows.push({ a, b, q, r });
    a = b;
    b = r;
  }
  return rows;
}

/* ----------------------------------------------------------------- 1. Listing divisors (concepts GCD, listing) */

function DivisorsView({ conceptId, start, title, caption, predict, challenges }: { conceptId: string; start: [number, number]; title: string; caption: string; predict: PredictSpec; challenges: Challenge[] }) {
  const [a, setA] = useState(start[0]);
  const [b, setB] = useState(start[1]);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const da = divisors(a);
  const db = divisors(b);
  const common = da.filter((d) => db.includes(d));
  const g = Math.max(...common);

  const row = (n: number, list: number[]) => (
    <div className="m-divrow">
      <span className="m-form-name">Divisors of {n}</span>
      <div className="m-divs">
        {list.map((d) => (
          <span key={d} className={d === g ? "m-div is-gcd" : common.includes(d) ? "m-div is-common" : "m-div"}>
            {d}
            {d === g ? <small>GCD</small> : null}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <NumberBox label="a" value={a} min={1} max={500} onValue={(v) => { setA(v); setUsed(true); }} />
            <NumberBox label="b" value={b} min={1} max={500} onValue={(v) => { setB(v); setUsed(true); }} />
            <Chips label="Try" options={["72,90", "12,18", "252,198"].map((v) => ({ value: v, label: v.replace(",", " and ") }))} value={`${a},${b}`} onChange={(v) => { const [x, y] = v.split(",").map(Number); setA(x); setB(y); setUsed(true); }} />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Divisors of ${a}: {${da.join(", ")}}\nDivisors of ${b}: {${db.join(", ")}}\nCommon divisors: {${common.join(", ")}}\nThe largest common divisor is ${g}.\nVerification: ${a} ÷ ${g} = ${a / g} and ${b} ÷ ${g} = ${b / g}.`} highlights={[`is ${g}.`]} />}
      >
        {row(a, da)}
        {row(b, db)}
        <Big state="ok">
          GCD({a}, {b}) = <strong>{g}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock topicId="mgcd" conceptId={conceptId} revealed={used} items={challenges} />
    </>
  );
}

export function GcdDefDemo() {
  return (
    <DivisorsView
      conceptId="m-gc-gcd"
      start={[12, 18]}
      title="The greatest common divisor"
      caption="The divisors of each number appear as chips. Common ones are highlighted, and the largest is marked as the GCD. Change the numbers to try others."
      predict={{ question: "GCD(12, 18) = ?", options: ["6", "3", "36"], answer: 0, explain: "The common divisors are 1, 2, 3 and 6." }}
      challenges={[
        { kind: "choice", prompt: "GCD is also called…", options: ["HCF", "LCM"], answer: 0, explain: "Highest Common Factor." },
        { kind: "choice", prompt: "The GCD divides both numbers…", options: ["exactly, leaving no remainder", "with remainder 1"], answer: 0, explain: "It divides both a and b exactly." },
        { kind: "choice", prompt: "Common divisors of 12 and 18?", options: ["1, 2, 3, 6", "1, 2, 3, 4, 6"], answer: 0, explain: "4 does not divide 18." },
      ]}
    />
  );
}

export function ListingDemo() {
  return (
    <DivisorsView
      conceptId="m-gc-list"
      start={[72, 90]}
      title="GCD(72, 90) by listing divisors"
      caption="The A1 example. Divisors of 72 and 90 as chips; the common ones light up and the largest, 18, is the GCD."
      predict={{ question: "Which is the largest common divisor of 72 and 90?", options: ["9", "18", "36"], answer: 1, explain: "36 does not divide 90; 18 does." }}
      challenges={[
        { kind: "choice", prompt: "Common divisors of 72 and 90?", options: ["{1, 2, 3, 6, 9, 18}", "{1, 2, 3, 6, 9}"], answer: 0, explain: "18 divides both." },
        { kind: "choice", prompt: "72 ÷ 18 = 4 and 90 ÷ 18 = 5. Why is 18 the greatest?", options: ["4 and 5 have no common factor other than 1", "4 and 5 are small"], answer: 0, explain: "No larger number divides both." },
        { kind: "choice", prompt: "How many divisors does 72 have?", options: ["12", "10", "8"], answer: 0, explain: "{1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72}." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. LCM by multiples */

function multiplesRun(a: number, b: number, steps: number) {
  const la = [a];
  const lb = [b];
  for (let i = 0; i < steps && la[la.length - 1] !== lb[lb.length - 1]; i++) {
    if (la[la.length - 1] < lb[lb.length - 1]) la.push(la[la.length - 1] + a);
    else lb.push(lb[lb.length - 1] + b);
  }
  return { la, lb, done: la[la.length - 1] === lb[lb.length - 1] };
}

export function MultiplesDemo() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(6);
  const [t, setT] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const run = multiplesRun(a, b, t);
  const L = lcm(a, b);
  const full = multiplesRun(a, b, 10000);
  const cap = (list: number[]) => (list.length > 14 ? ["…", ...list.slice(-13)] : list);

  return (
    <>
      <DemoFrame
        title="LCM by multiples"
        caption="Each Step adds the next multiple to the row that is behind. When both rows reach the same number, that first common multiple is the LCM."
        controls={
          <>
            <div className="en-row">
              <button type="button" className="button button-primary ai-run" onClick={() => setT(run.done ? 0 : t + 1)}>{run.done ? "↻ Start again" : "Step ▶"}</button>
              <button type="button" className="button button-small ai-run" onClick={() => setT(full.la.length + full.lb.length)}>Show all</button>
            </div>
            <NumberBox label="a" value={a} min={1} max={60} onValue={(v) => { setA(v); setT(0); }} />
            <NumberBox label="b" value={b} min={1} max={60} onValue={(v) => { setB(v); setT(0); }} />
            <PredictHint spec={{ question: "LCM(4, 6) = ?", options: ["24", "12", "2"], answer: 1, explain: "12 is the first number common to both lists." }} guess={guess} onGuess={setGuess} revealed={run.done} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Multiples of ${a}: ${run.la.join(", ")}${run.done ? "" : ", …"}\nMultiples of ${b}: ${run.lb.join(", ")}${run.done ? "" : ", …"}${run.done ? `\nThe first number common to both lists is ${L}, so LCM(${a}, ${b}) = ${L}.` : ""}`} highlights={run.done ? [`= ${L}.`] : []} />}
      >
        {[{ n: a, list: run.la }, { n: b, list: run.lb }].map((r) => (
          <div key={r.n + "-" + r.list.length} className="m-divrow">
            <span className="m-form-name">Multiples of {r.n}</span>
            <div className="m-divs">
              {cap(r.list).map((m, i) => (
                <span key={`${i}-${m}`} className={run.done && m === L ? "m-div is-gcd" : typeof m === "number" && i === cap(r.list).length - 1 ? "m-div is-new" : "m-div"}>
                  {m}
                  {run.done && m === L ? <small>LCM</small> : null}
                </span>
              ))}
            </div>
          </div>
        ))}
        <Big state={run.done ? "ok" : null}>
          LCM({a}, {b}) = <strong>{run.done ? L : "…"}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mgcd"
        conceptId="m-gc-lcm"
        revealed={t > 0}
        items={[
          { kind: "choice", prompt: "The LCM is the smallest positive integer that…", options: ["both numbers divide exactly", "divides both numbers"], answer: 0, explain: "It is a multiple of both a and b." },
          { kind: "choice", prompt: "LCM(8, 20) = ?", options: ["40", "160", "4"], answer: 0, explain: "8 × 20 ÷ GCD 4 = 40." },
          { kind: "choice", prompt: "First multiples of 6?", options: ["6, 12, 18", "1, 2, 3, 6"], answer: 0, explain: "Those are multiples; 1, 2, 3, 6 are divisors." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Prime factors and Venn */

export function PrimeDemo() {
  const [a, setA] = useState(84);
  const [b, setB] = useState(126);
  const la = ladder(a);
  const lb = ladder(b);
  const steps = useSteps(Math.max(la.length, lb.length) + 1);
  const [guess, setGuess] = useState<number | null>(null);
  const pa = powers(a);
  const pb = powers(b);
  const primes = [...new Set([...pa.keys(), ...pb.keys()])].sort((x, y) => x - y);
  const shared: number[] = [];
  const left: number[] = [];
  const right: number[] = [];
  for (const p of primes) {
    const ea = pa.get(p) ?? 0;
    const eb = pb.get(p) ?? 0;
    const m = Math.min(ea, eb);
    for (let i = 0; i < m; i++) shared.push(p);
    for (let i = m; i < ea; i++) left.push(p);
    for (let i = m; i < eb; i++) right.push(p);
  }
  const G = gcd(a, b);
  const L = lcm(a, b);
  const venn = steps.done;
  const gcdText = primes.filter((p) => pa.has(p) && pb.has(p)).map((p) => `${p}^${Math.min(pa.get(p)!, pb.get(p)!)}`).join(" × ");
  const lcmText = primes.map((p) => `${p}^${Math.max(pa.get(p) ?? 0, pb.get(p) ?? 0)}`).join(" × ");

  return (
    <>
      <DemoFrame
        title="Prime factors and a Venn diagram"
        caption="Step through the division ladders for 84 and 126. Then shared primes go in the middle (GCD) and all the primes together give the LCM."
        controls={
          <>
            <StepButtons steps={steps} />
            <NumberBox label="a" value={a} min={2} max={2000} onValue={(v) => { setA(v); steps.reset(); }} />
            <NumberBox label="b" value={b} min={2} max={2000} onValue={(v) => { setB(v); steps.reset(); }} />
            <PredictHint spec={{ question: "84 = 2^2 × 3 × 7 and 126 = 2 × 3^2 × 7. GCD = ?", options: ["42", "252", "21"], answer: 0, explain: "Common primes with the lowest powers: 2 × 3 × 7 = 42." }} guess={guess} onGuess={setGuess} revealed={venn} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`${a} = ${factorText(a)} and ${b} = ${factorText(b)}\nGCD = ${gcdText || "1"} = ${G}\nLCM = ${lcmText} = ${L}\nCheck: ${G} × ${L} = ${G * L} and ${a} × ${b} = ${a * b}`)} highlights={venn ? [`= ${G}`, `= ${L}`] : []} />}
      >
        <div className="m-split">
          {[{ n: a, rows: la }, { n: b, rows: lb }].map((x) => (
            <StepTable key={x.n} label={`Ladder for ${x.n}`} headers={["Divide by", String(x.n)]} rows={x.rows.map((r) => [String(r.p), String(r.q)])} shown={steps.shown} highlightCol={0} />
          ))}
        </div>
        {venn ? (
          <div className="m-venn" aria-label="Venn diagram of prime factors">
            <div className="m-venn-a"><small>{a} only</small>{left.map((p, i) => <span key={i} className="m-div">{p}</span>)}</div>
            <div className="m-venn-mid"><small>shared → GCD {G}</small>{shared.map((p, i) => <span key={i} className="m-div is-gcd">{p}</span>)}</div>
            <div className="m-venn-b"><small>{b} only</small>{right.map((p, i) => <span key={i} className="m-div">{p}</span>)}</div>
          </div>
        ) : (
          <p className="panel-note">Press Step until both ladders reach 1 to see the Venn diagram.</p>
        )}
        {venn ? (
          <Big state="ok">
            GCD = <strong>{G}</strong> · LCM = <strong>{L}</strong>
          </Big>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="mgcd"
        conceptId="m-gc-prime"
        revealed={steps.shown > 1}
        items={[
          { kind: "choice", prompt: "The LCM takes every prime with its…", options: ["highest power", "lowest power"], answer: 0, explain: "The GCD takes the lowest power of each common prime." },
          { kind: "choice", prompt: "LCM(84, 126) = ?", options: ["252", "42", "10584"], answer: 0, explain: "2^2 × 3^2 × 7 = 252." },
          { kind: "choice", prompt: "126 as primes?", options: ["2 × 3^2 × 7", "2^2 × 3 × 7"], answer: 0, explain: "126 = 2 × 63 = 2 × 3 × 3 × 7." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Euclid's algorithm */

function euclidTiles(a: number, b: number) {
  const tiles: { x: number; y: number; s: number; step: number }[] = [];
  let x = 0;
  let y = 0;
  let w = Math.max(a, b);
  let h = Math.min(a, b);
  let step = 0;
  while (w > 0 && h > 0 && step < 30) {
    const s = Math.min(w, h);
    if (w >= h) {
      const q = Math.floor(w / h);
      for (let i = 0; i < q; i++) tiles.push({ x: x + i * s, y, s, step });
      x += q * s;
      w -= q * s;
    } else {
      const q = Math.floor(h / w);
      for (let i = 0; i < q; i++) tiles.push({ x, y: y + i * s, s, step });
      y += q * s;
      h -= q * s;
    }
    step += 1;
  }
  return tiles;
}

export function EuclidDemo() {
  const [a, setA] = useState(1071);
  const [b, setB] = useState(462);
  const rows = euclidRows(a, b);
  const steps = useSteps(rows.length);
  const [guess, setGuess] = useState<number | null>(null);
  const W = Math.max(a, b);
  const H = Math.min(a, b);
  const tiles = euclidTiles(a, b).filter((t) => t.step < steps.shown);
  const G = rows[rows.length - 1]?.b ?? W;

  return (
    <>
      <DemoFrame
        title="Euclid’s algorithm, one row per step"
        caption="Each Step divides a by b and keeps the remainder: GCD(a, b) = GCD(b, a mod b). The rectangle is cut into the largest squares possible; the last square size is the GCD."
        controls={
          <>
            <StepButtons steps={steps} />
            <NumberBox label="a" value={a} min={1} max={5000} onValue={(v) => { setA(v); steps.reset(); }} />
            <NumberBox label="b" value={b} min={1} max={5000} onValue={(v) => { setB(v); steps.reset(); }} />
            <Chips label="Try" options={["1071,462", "35,15", "252,198"].map((v) => ({ value: v, label: `GCD(${v.replace(",", ", ")})` }))} value={`${a},${b}`} onChange={(v) => { const [x, y] = v.split(",").map(Number); setA(x); setB(y); steps.reset(); }} />
            <PredictHint spec={{ question: "1071 = 2 × 462 + 147. What is the next pair?", options: ["(462, 147)", "(1071, 147)"], answer: 0, explain: "The new pair is (old b, remainder) = (462, 147).", context: "Euclid’s algorithm is finding GCD(1071, 462). It starts with the pair (a, b) = (1071, 462); each step divides a by b and builds a new pair from the numbers in that division." }} guess={guess} onGuess={setGuess} revealed={steps.shown >= 2} />
          </>
        }
        footer={<PromptPanel label="Python" code={`def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a\n\nprint(gcd(${a}, ${b}))${steps.done ? `\n# Output: ${G}` : ""}`} highlights={steps.done ? [`# Output: ${G}`] : []} />}
      >
        <StepTable label="Euclid table" headers={["a", "b", "a = q × b + r", "Remainder r"]} rows={rows.map((r) => [String(r.a), String(r.b), `${r.a} = ${r.q} × ${r.b} + ${r.r}`, String(r.r)])} shown={steps.shown} highlightCol={3} />
        <svg className="m-euclid" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMin meet" role="img" aria-label={`${W} by ${H} rectangle cut into squares`}>
          <rect x={0} y={0} width={W} height={H} className="m-euclid-frame" />
          {tiles.map((t, i) => (
            <rect key={i} x={t.x} y={t.y} width={t.s} height={t.s} className={`m-euclid-sq is-s${t.step % 3}`} />
          ))}
        </svg>
        {steps.done ? (
          <Big state="ok">
            GCD({a}, {b}) = <strong>{G}</strong>
          </Big>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="mgcd"
        conceptId="m-gc-euclid"
        revealed={steps.shown > 1}
        items={[
          { kind: "choice", prompt: "When does Euclid’s algorithm stop?", options: ["When the remainder becomes 0", "When a = b"], answer: 0, explain: "When a mod b = 0 there is nothing left to divide, so it stops; the last non-zero remainder (the current b) is the GCD.", context: "Euclid’s algorithm finds the GCD of a and b by replacing the pair (a, b) with (b, a mod b) again and again, where a mod b is the remainder of a ÷ b." },
          { kind: "choice", prompt: "GCD(35, 15) = ?", options: ["5", "15", "1"], answer: 0, explain: "(35, 15): 35 mod 15 = 5, so the pair becomes (15, 5); 15 mod 5 = 0, so the GCD is 5.", context: "Euclid’s algorithm finds the GCD of a and b by replacing the pair (a, b) with (b, a mod b) again and again, where a mod b is the remainder of a ÷ b." },
          { kind: "choice", prompt: "Check for GCD(1071, 462) = 21: 1071 ÷ 21 = ?", options: ["51", "21", "22"], answer: 0, explain: "1071 ÷ 21 = 51 and 462 ÷ 21 = 22." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. GCD × LCM */

type Slot = "g" | "l" | "a" | "b";

export function ProductDemo() {
  const [vals, setVals] = useState<Record<Slot, number>>({ g: 12, l: 360, a: 72, b: 60 });
  const [unknown, setUnknown] = useState<Slot>("b");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const { g, l, a, b } = vals;
  const computed = unknown === "g" ? (a * b) / l : unknown === "l" ? (a * b) / g : unknown === "a" ? (g * l) / b : (g * l) / a;
  const v = { ...vals, [unknown]: computed };
  const whole = Number.isInteger(computed) && computed > 0;
  const ok = whole && gcd(v.a, v.b) === v.g && lcm(v.a, v.b) === v.l;
  const labels: Record<Slot, string> = { g: "GCD", l: "LCM", a: "a", b: "b" };
  const formula: Record<Slot, string> = {
    g: `GCD = (a × b) ÷ LCM = (${a} × ${b}) ÷ ${l} = ${a * b} ÷ ${l}`,
    l: `LCM = (a × b) ÷ GCD = (${a} × ${b}) ÷ ${g} = ${a * b} ÷ ${g}`,
    a: `a = (GCD × LCM) ÷ b = (${g} × ${l}) ÷ ${b} = ${g * l} ÷ ${b}`,
    b: `b = (GCD × LCM) ÷ a = (${g} × ${l}) ÷ ${a} = ${g * l} ÷ ${a}`,
  };

  return (
    <>
      <DemoFrame
        title="GCD × LCM = a × b"
        caption="Choose which value is unknown and enter the other three. The fourth is calculated, then checked with prime factors. Default: GCD 12, LCM 360, a = 72 → b = 60."
        controls={
          <>
            <Segmented label="Unknown" value={unknown} options={(["g", "l", "a", "b"] as Slot[]).map((s) => ({ value: s, label: labels[s] }))} onChange={(s) => { setUnknown(s); setUsed(true); }} />
            {(["g", "l", "a", "b"] as Slot[]).filter((s) => s !== unknown).map((s) => (
              <NumberBox key={s} label={labels[s]} value={vals[s]} min={1} max={100000} onValue={(n) => { setVals({ ...vals, [s]: n }); setUsed(true); }} />
            ))}
            <PredictHint spec={{ question: "GCD 12, LCM 360, one number 72. The other is…", options: ["60", "30", "4320"], answer: 0, explain: "12 × 360 = 4320 and 4320 ÷ 72 = 60." }} guess={guess} onGuess={setGuess} revealed={used || unknown === "b"} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={sup(`${formula[unknown]} = ${whole ? computed : computed.toFixed(3)}\n${whole ? `Check with prime factors: ${v.a} = ${factorText(v.a)} and ${v.b} = ${factorText(v.b)}\nGCD (lowest powers) = ${gcd(v.a, v.b)} · LCM (highest powers) = ${lcm(v.a, v.b)}\n${ok ? "Both match the given values." : "These do not match the given values."}` : "Not a whole number, so no such pair exists."}`)}
            highlights={[ok ? "Both match the given values." : ""]}
          />
        }
      >
        <div className="m-pair">
          {(["g", "l", "a", "b"] as Slot[]).map((s) => (
            <p key={s} className={s === unknown ? (ok ? "m-card is-ok" : "m-card is-bad") : "m-card"}>
              <small>{labels[s]}{s === unknown ? " (calculated)" : ""}</small>
              <strong>{s === unknown ? (whole ? computed : computed.toFixed(2)) : vals[s]}</strong>
            </p>
          ))}
        </div>
        <Big state={ok ? "ok" : "bad"}>
          {v.g} × {v.l} = <strong>{v.g * v.l}</strong> {Math.abs(v.g * v.l - v.a * v.b) < 1e-9 ? "=" : "≠"} {v.a} × {v.b}
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mgcd"
        conceptId="m-gc-product"
        revealed={used}
        items={[
          { kind: "choice", prompt: "For 8 and 20, GCD × LCM = ?", options: ["160", "40", "4"], answer: 0, explain: "4 × 40 = 160 = 8 × 20." },
          { kind: "choice", prompt: "You know the GCD, the LCM and one of two numbers. The other number = …", options: ["(GCD × LCM) ÷ known number", "GCD + LCM"], answer: 0, explain: "From a × b = GCD × LCM." },
          { kind: "choice", prompt: "72 = 2^3 × 3^2 and 60 = 2^2 × 3 × 5. GCD?", options: ["12", "360", "6"], answer: 0, explain: "Lowest powers: 2^2 × 3^1 = 12." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Three methods race */

export function RaceDemo() {
  const [a, setA] = useState(252);
  const [b, setB] = useState(198);
  const [run, setRun] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const G = gcd(a, b);
  const da = divisors(a);
  const db = divisors(b);
  const common = da.filter((d) => db.includes(d));
  const euclid = euclidRows(a, b);
  const listingSteps = a + b;
  const primeSteps = ladder(a).length + ladder(b).length;
  const most = Math.max(listingSteps, primeSteps, euclid.length);
  const methods = [
    { name: "Listing divisors", steps: listingSteps, unit: "numbers checked", detail: `Common: {${common.join(", ")}}` },
    { name: "Prime factors", steps: primeSteps, unit: "divisions", detail: sup(`${factorText(a)} and ${factorText(b)}`) },
    { name: "Euclid’s algorithm", steps: euclid.length, unit: "divisions", detail: `Remainders ${euclid.map((r) => r.r).join(", ")}` },
  ];

  return (
    <>
      <DemoFrame
        title="Three methods race"
        caption="For 252 and 198, listing divisors, prime factors and Euclid’s algorithm all end at 18. The bars compare how many steps each needs."
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setRun(run + 1)}>▶ Run the race again</button>
            <NumberBox label="a" value={a} min={2} max={2000} onValue={(v) => { setA(v); setRun(run + 1); }} />
            <NumberBox label="b" value={b} min={2} max={2000} onValue={(v) => { setB(v); setRun(run + 1); }} />
            <Readout>{`GCD = ${G}\nLCM = ${lcm(a, b)}\nGCD × LCM = ${G * lcm(a, b)} = ${a} × ${b}`}</Readout>
            <PredictHint spec={{ question: "Which method needs the fewest steps?", options: ["Listing divisors", "Prime factors", "Euclid’s algorithm"], answer: 2, explain: "Euclid’s algorithm is the fastest method: a few divisions, with no long lists.", context: "Three ways to find a GCD: list all divisors of both numbers, break both numbers into prime factors, or use Euclid’s algorithm (keep dividing and taking remainders)." }} guess={guess} onGuess={setGuess} revealed={run > 1} />
          </>
        }
        footer={<PromptPanel label="Python" code={`def gcd(a, b):\n    while b:\n        a, b = b, a % b\n    return a\n\na, b = ${a}, ${b}\ng = gcd(a, b)\nprint(g, a * b // g)\n# Output: ${G} ${lcm(a, b)}`} highlights={[`# Output: ${G} ${lcm(a, b)}`]} />}
      >
        <div className="m-race" key={run}>
          {methods.map((m) => (
            <div key={m.name} className="m-lane">
              <span className="m-form-name">{m.name}<small>{m.detail}</small></span>
              <span className="m-lane-bar"><span style={{ width: `${Math.max(3, (m.steps / most) * 100)}%` }} /></span>
              <span className="m-lane-end"><strong>{m.steps}</strong> {m.unit} → GCD {G}</span>
            </div>
          ))}
        </div>
        <Big state="ok">
          All three: GCD({a}, {b}) = <strong>{G}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mgcd"
        conceptId="m-gc-methods"
        revealed={run > 1}
        items={[
          { kind: "choice", prompt: "LCM(252, 198) = ?", options: ["2772", "49896", "18"], answer: 0, explain: "2^2 × 3^2 × 7 × 11 = 2772." },
          { kind: "choice", prompt: "Which method also gives the LCM directly?", options: ["Prime factorisation", "Listing divisors"], answer: 0, explain: "Prime factorisation also gives the LCM." },
          { kind: "choice", prompt: "GCD(252, 198) = 18 and LCM(252, 198) = 2772. What is 18 × 2772?", options: ["49896", "4986"], answer: 0, explain: "It equals 252 × 198 = 49896." },
        ]}
      />
    </>
  );
}
