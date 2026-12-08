import "../styles/q-qhcf.css";
import { useState, type ReactNode } from "react";
import { DemoFrame, Segmented, Slider } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel } from "./genaiPractice";
import { QBar, QChips, QIdea, QResult, factorStr, factorise, fmt, gcd, gcdAll, lcm, lcmAll, powersStr, pw, toInt } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

/** "84, 120" → [84, 120] */
const nums = (text: string) => text.split(/[,\s]+/).filter(Boolean).map(toInt);

function listCheck(count: [number, number], min: number, max: number, sample: string) {
  return (text: string) => {
    const parts = text.split(/[,\s]+/).filter(Boolean);
    if (parts.length < count[0] || parts.length > count[1]) return count[0] === count[1] ? `Type ${count[0]} whole numbers with commas, like ${sample}.` : `Type ${count[0]} to ${count[1]} whole numbers with commas, like ${sample}.`;
    if (parts.some((p) => !/^\d+$/.test(p.replace(/,/g, "")))) return `Use whole numbers only, like ${sample}.`;
    if (parts.map(toInt).some((n) => n < min || n > max)) return `Keep each number from ${fmt(min)} to ${fmt(max)}.`;
    return null;
  };
}

/** Union of the primes of several numbers, with each number's power. */
function primeTable(list: number[]) {
  const maps = list.map((n) => new Map(factorise(n)));
  const primes = [...new Set(maps.flatMap((m) => [...m.keys()]))].sort((a, b) => a - b);
  return primes.map((p) => ({ p, e: maps.map((m) => m.get(p) ?? 0) }));
}
const hcfStr = (list: number[]) => powersStr(primeTable(list).map(({ p, e }) => [p, Math.min(...e)] as [number, number]));
const lcmStr = (list: number[]) => powersStr(primeTable(list).map(({ p, e }) => [p, Math.max(...e)] as [number, number]));

/* ----------------------------------------------------------------- the one idea behind every HCF / LCM question */

/**
 * Every concept here is read off the same table of prime powers: the HCF takes the lowest power of each prime, the LCM
 * the highest. The strip names that idea and says which side of the table this question uses.
 */
function SameIdea({ children }: { children: ReactNode }) {
  return <QIdea idea="write each number as prime powers; the HCF takes the lowest power of each prime, the LCM the highest">{children}</QIdea>;
}

const pp = (p: number, e: number) => (e === 0 ? "—" : e === 1 ? String(p) : pw(p, e));

/**
 * The prime-power table: one row per prime, one column per number, then the lowest (HCF) and highest (LCM) power.
 * `sum` adds a column with the powers added together (what a × b uses), to show why a × b = HCF × LCM or why the
 * product is bigger than the LCM.
 */
function PowerTable({ list, show = ["hcf", "lcm"], proof, caption }: { list: number[]; show?: ("hcf" | "lcm" | "sum")[]; proof?: string; caption?: ReactNode }) {
  const rows = primeTable(list);
  const H = gcdAll(list);
  const L = lcmAll(list);
  return (
    <div className="qa-table-wrap" data-proof={proof}>
      <table className="qa-table qh-pow">
        <thead>
          <tr>
            <th scope="col">prime</th>
            {list.map((n, i) => (
              <th key={i} scope="col">
                in {fmt(n)}
              </th>
            ))}
            {show.includes("hcf") ? <th scope="col">HCF: lowest</th> : null}
            {show.includes("lcm") ? <th scope="col">LCM: highest</th> : null}
            {show.includes("sum") ? <th scope="col">{list.map(fmt).join(" × ")}: added</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ p, e }) => {
            const lo = Math.min(...e);
            const hi = Math.max(...e);
            const sum = e.reduce((x, y) => x + y, 0);
            return (
              <tr key={p}>
                <th scope="row">{p}</th>
                {e.map((x, i) => (
                  <td key={i}>{pp(p, x)}</td>
                ))}
                {show.includes("hcf") ? <td className="is-ok">{pp(p, lo)}</td> : null}
                {show.includes("lcm") ? <td className="is-main">{pp(p, hi)}</td> : null}
                {show.includes("sum") ? <td className={sum > hi && !show.includes("hcf") ? "qh-extra" : undefined}>{pp(p, sum)}</td> : null}
              </tr>
            );
          })}
          <tr className="qh-pow-total">
            <th scope="row">=</th>
            {list.map((n, i) => (
              <td key={i}>{fmt(n)}</td>
            ))}
            {show.includes("hcf") ? <td className="is-ok">{fmt(H)}</td> : null}
            {show.includes("lcm") ? <td className="is-main">{fmt(L)}</td> : null}
            {show.includes("sum") ? <td>{fmt(list.reduce((x, y) => x * y, 1))}</td> : null}
          </tr>
        </tbody>
      </table>
      {caption ? <p className="qa-note qh-pow-note">{caption}</p> : null}
    </div>
  );
}

/* ----------------------------------------------------------------- 1. Prime-factor Venn (HCF and LCM by prime factorisation) */

export function VennDemo() {
  const [pair, setPair] = useState<[number, number]>([84, 120]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [a, b] = pair;
  const table = primeTable(pair);
  const shared = table.flatMap(({ p, e }) => Array<number>(Math.min(e[0], e[1])).fill(p));
  const onlyA = table.flatMap(({ p, e }) => Array<number>(e[0] - Math.min(e[0], e[1])).fill(p));
  const onlyB = table.flatMap(({ p, e }) => Array<number>(e[1] - Math.min(e[0], e[1])).fill(p));
  const H = gcd(a, b);
  const L = lcm(a, b);
  const steps = useStepPlayer(5, "last", 900);
  const at = steps.index;
  const lines = [
    `${a} = ${factorStr(a)} and ${b} = ${factorStr(b)}.`,
    `Shared primes go in the middle: ${shared.join(" × ") || "none"}. The rest stay on their own side.`,
    `HCF = ${hcfStr(pair)} = ${H}: the middle only (the lowest power of each common prime).`,
    `LCM = ${lcmStr(pair)} = ${fmt(L)}: everything in the picture (the highest power of every prime).`,
    `Check: HCF × LCM = ${H} × ${fmt(L)} = ${fmt(H * L)}, and ${a} × ${b} = ${fmt(a * b)}.`,
  ];
  const chip = (p: number, i: number, tone: string) => ({ text: p, tone, key: `${p}-${i}` });

  return (
    <>
      <DemoFrame
        title="Prime-factor Venn: 84 and 120"
        caption="Each number's primes sit in its own circle. Shared primes go in the overlap: their product is the HCF. Everything in the picture multiplied together is the LCM."
        controls={
          <>
            <TryOwn label="Two numbers" value={`${a}, ${b}`} onValue={(v) => { const [x, y] = nums(v); setPair([x, y]); replay.replay(); }} check={listCheck([2, 2], 2, 100000, "84, 120")} maxLength={15} examples={[{ value: "84, 120" }, { value: "18, 24" }, { value: "60, 72" }]} />
            <PredictHint spec={{ question: "84 = 2² × 3 × 7 and 120 = 2³ × 3 × 5. Which power of 2 goes into the HCF?", options: ["2²", "2³", "2⁵"], answer: 0, explain: "The HCF takes the lowest power of each common prime." }} guess={guess} onGuess={setGuess} revealed={steps.moved || a !== 84 || b !== 120} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: HCF = ${H} and LCM = ${fmt(L)}.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${a}-${b}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{a} = {factorStr(a)} · {b} = {factorStr(b)}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here we see it as a picture: the overlap holds the lowest power of each shared prime (the HCF); the whole picture holds the highest power of every prime (the LCM).</SameIdea>
          <div className={`qh-venn${at >= 1 ? " is-sorted" : ""}`} data-proof="venn" role="group" aria-label={`Venn diagram of the primes of ${a} and ${b}`}>
            <div className="qh-zone is-a">
              <p className="qa-box-label">only {a}</p>
              <QChips label={`Primes only in ${a}`} items={(at >= 1 ? onlyA : factorise(a).flatMap(([p, e]) => Array<number>(e).fill(p))).map((p, i) => chip(p, i, "main"))} />
            </div>
            <div className={`qh-zone is-both${at === 2 ? " is-now" : ""}`} data-proof="middle">
              <p className="qa-box-label">both</p>
              {at >= 1 ? <QChips label="Shared primes" items={shared.map((p, i) => chip(p, i, "ok"))} /> : <p className="qa-note">?</p>}
            </div>
            <div className="qh-zone is-b">
              <p className="qa-box-label">only {b}</p>
              <QChips label={`Primes only in ${b}`} items={(at >= 1 ? onlyB : factorise(b).flatMap(([p, e]) => Array<number>(e).fill(p))).map((p, i) => chip(p, i, "alt"))} />
            </div>
          </div>
          <div className="qa-two">
            <div className={`qa-box${at === 2 ? " is-look" : " is-ok"}`} data-proof="hcf">
              <p className="qa-box-label">HCF = middle only</p>
              <p className="qa-big">{at >= 2 ? <>{hcfStr(pair)} = <b>{H}</b></> : "?"}</p>
            </div>
            <div className={`qa-box${at === 3 ? " is-look" : " is-main"}`} data-proof="lcm">
              <p className="qa-box-label">LCM = everything</p>
              <p className="qa-big">{at >= 3 ? <>{lcmStr(pair)} = <b>{fmt(L)}</b></> : "?"}</p>
            </div>
          </div>
          {at >= 4 ? (
            <QResult proof="check">
              {H} × {fmt(L)} = <b>{fmt(H * L)}</b> = {a} × {b} ✓
            </QResult>
          ) : (
            <QResult state="wait">HCF × LCM = a × b ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Fill the Venn diagram" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-prime"
        revealed={steps.moved || a !== 84 || b !== 120}
        items={[
          { kind: "choice", prompt: "HCF of 84 and 120?", options: ["12", "4", "840"], answer: 0, explain: "HCF = 2² × 3 = 12.", hint: "Multiply the primes in the middle.", proof: '[data-proof="middle"]' },
          { kind: "choice", prompt: "LCM of 84 and 120?", options: ["840", "10,080", "120"], answer: 0, explain: "LCM = 2³ × 3 × 5 × 7 = 840.", hint: "Multiply every prime in the picture.", proof: '[data-proof="lcm"]' },
          { kind: "choice", prompt: "Smallest number both 18 and 24 divide exactly?", options: ["72", "6", "432"], answer: 0, explain: "18 = 2 × 3², 24 = 2³ × 3. LCM = 2³ × 3² = 72.", hint: "Try the 18, 24 chip and read the LCM.", proof: '[data-proof="lcm"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Find the other number (HCF × LCM = a × b) */

type Unknown = "b" | "lcm" | "hcf";
const ORDER: Record<Unknown, { label: string; sample: string }> = {
  b: { label: "HCF, LCM, a", sample: "12, 360, 60" },
  lcm: { label: "HCF, a, b", sample: "12, 60, 72" },
  hcf: { label: "LCM, a, b", sample: "360, 60, 72" },
};

export function OtherNumberDemo() {
  const [unknown, setUnknown] = useState<Unknown>("b");
  const [text, setText] = useState(ORDER.b.sample);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const v = nums(text);
  let H = 0, L = 0, a = 0, b = 0;
  if (unknown === "b") [H, L, a] = v;
  if (unknown === "lcm") [H, a, b] = v;
  if (unknown === "hcf") [L, a, b] = v;
  const known = unknown === "b" ? H * L : a * b;
  const divisor = unknown === "b" ? a : unknown === "lcm" ? H : L;
  const whole = known % divisor === 0;
  const found = whole ? known / divisor : known / divisor;
  if (unknown === "b") b = found;
  if (unknown === "lcm") L = found;
  if (unknown === "hcf") H = found;
  const realH = whole ? gcd(a, b) : 0;
  const realL = whole ? lcm(a, b) : 0;
  const ok = whole && realH === H && realL === L;
  const name = unknown === "b" ? "b" : unknown === "lcm" ? "LCM" : "HCF";
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const lines = [
    "a × b = HCF × LCM.",
    unknown === "b" ? `${a} × b = ${H} × ${L} = ${fmt(known)}.` : unknown === "lcm" ? `${a} × ${b} = ${H} × LCM, so ${fmt(known)} = ${H} × LCM.` : `${a} × ${b} = HCF × ${L}, so ${fmt(known)} = HCF × ${L}.`,
    whole ? `${name} = ${fmt(known)} / ${divisor} = ${fmt(found)}.` : `${fmt(known)} / ${divisor} is not a whole number, so no ${name} works.`,
    whole ? `Verify: ${a} = ${factorStr(a)} and ${b} = ${factorStr(b)}, so HCF = ${hcfStr([a, b])} = ${realH} and LCM = ${lcmStr([a, b])} = ${realL}.` : "Nothing to verify.",
  ];
  const isDefault = unknown === "b" && text === ORDER.b.sample;

  return (
    <>
      <DemoFrame
        title="Find the other number: HCF 12, LCM 360, a = 60"
        caption="The product of two numbers always equals HCF × LCM. Choose what is missing, enter the other three, and the scale balances to find it. The last step shows why: 60 = 2² × 3 × 5 and 72 = 2³ × 3². For 2, the HCF takes 2² and the LCM takes 2³; together that is 2⁵, the same as in 60 × 72. Every prime splits the same way."
        controls={
          <>
            <Segmented label="Missing" value={unknown} options={[{ value: "b", label: "b" }, { value: "lcm", label: "LCM" }, { value: "hcf", label: "HCF" }]} onChange={(u) => { setUnknown(u); setText(ORDER[u].sample); replay.replay(); }} />
            <TryOwn label={ORDER[unknown].label} value={text} onValue={(t) => { setText(t); replay.replay(); }} check={listCheck([3, 3], 1, 100000, ORDER[unknown].sample)} maxLength={22} examples={[{ value: ORDER[unknown].sample }, ...(unknown === "b" ? [{ value: "12, 840, 84" }] : [])]} />
            <PredictHint spec={{ question: "HCF 12, LCM 360, a = 60. What is 12 × 360?", options: ["4320", "432", "720"], answer: 0, explain: "So 60 × b = 4320." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + (ok ? `\nFinal answer: ${name === "b" ? "the other number" : `the ${name}`} is ${fmt(found)}.` : "")} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${unknown}-${text}-${replay.key}`}>
          <QBar>
            <p>a × b = HCF × LCM</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here we use both at once: for each prime, one number has the lower power and the other the higher. The HCF gets the lower, the LCM the higher, so HCF × LCM uses exactly the same powers as a × b.</SameIdea>
          <div className="qh-scale" data-proof="scale">
            <div className="qa-box is-main">
              <p className="qa-box-label">a × b</p>
              <p className="qa-big">
                {a} × <span className={unknown === "b" ? "qh-unknown" : undefined}>{unknown === "b" && at < 2 ? "b" : fmt(b)}</span>
              </p>
            </div>
            <span className="qh-eq" aria-hidden="true">=</span>
            <div className="qa-box is-alt">
              <p className="qa-box-label">HCF × LCM</p>
              <p className="qa-big">
                <span className={unknown === "hcf" ? "qh-unknown" : undefined}>{unknown === "hcf" && at < 2 ? "HCF" : fmt(H)}</span> ×{" "}
                <span className={unknown === "lcm" ? "qh-unknown" : undefined}>{unknown === "lcm" && at < 2 ? "LCM" : fmt(L)}</span>
              </p>
            </div>
          </div>
          {at >= 1 ? <p className="qa-big qd-line">both sides = <b>{fmt(known)}</b></p> : null}
          {at >= 2 ? (
            whole ? (
              <p className="qa-big qd-line" data-proof="found">{name} = {fmt(known)} ÷ {divisor} = <b>{fmt(found)}</b></p>
            ) : (
              <QResult state="bad">{fmt(known)} ÷ {divisor} is not whole: these values cannot all be true.</QResult>
            )
          ) : null}
          {at >= 3 && whole && Number.isInteger(b) && b > 0 ? (
            <PowerTable
              list={[a, b]}
              show={["hcf", "lcm", "sum"]}
              proof="why"
              caption={`Why it balances: in each row, lowest + highest = the two powers added. So ${hcfStr([a, b])} × ${lcmStr([a, b])} uses the same primes as ${a} × ${fmt(b)}.`}
            />
          ) : null}
          {at >= 3 && whole ? (
            <div className="qa-two" data-proof="verify">
              <div className={`qa-box ${realH === H ? "is-ok" : "is-bad"}`}>
                <p className="qa-box-label">HCF({a}, {fmt(b)})</p>
                <p className="qa-mono">{hcfStr([a, b])} = {realH} {realH === H ? "✓" : `≠ ${H}`}</p>
              </div>
              <div className={`qa-box ${realL === L ? "is-ok" : "is-bad"}`}>
                <p className="qa-box-label">LCM({a}, {fmt(b)})</p>
                <p className="qa-mono">{lcmStr([a, b])} = {fmt(realL)} {realL === L ? "✓" : `≠ ${fmt(L)}`}</p>
              </div>
            </div>
          ) : null}
          {at >= 3 && whole ? (
            ok ? <QResult proof="answer">{name === "b" ? "other number" : name} = <b>{fmt(found)}</b> ✓</QResult> : <QResult state="bad">{name} = {fmt(found)} fits the product, but the check fails: no such pair exists.</QResult>
          ) : at < 3 ? (
            <QResult state="wait">{name} = ?</QResult>
          ) : null}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Find the missing number" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-product"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "HCF 12, LCM 360, one number 60. The other?", options: ["72", "6", "300"], answer: 0, explain: "60 × b = 12 × 360 = 4320, so b = 4320 / 60 = 72.", hint: "Divide both sides of the scale by 60.", proof: '[data-proof="found"]' },
          { kind: "choice", context: "Two numbers have HCF 12 and LCM 360. One of them is 60. Using HCF × LCM = a × b, we get 60 × b = 4320, so b = 72.", prompt: "Why check the HCF and LCM after finding 72?", options: ["To confirm 60 and 72 really have HCF 12 and LCM 360", "Because the formula is only approximate"], answer: 0, explain: "60 = 2² × 3 × 5 and 72 = 2³ × 3²: HCF = 12, LCM = 360.", hint: "Look at the two green check boxes.", proof: '[data-proof="verify"]' },
          { kind: "choice", prompt: "84 and 120 have HCF 12. Their LCM is…", options: ["840", "10,080", "120"], answer: 0, explain: "84 × 120 = 10,080 = 12 × LCM → LCM = 840.", hint: "Choose Missing: LCM and try 12, 84, 120.", proof: '[data-proof="scale"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Bells ringing together */

const clock = (minutes: number) => {
  const t = 9 * 60 + minutes;
  const h = Math.floor(t / 60) % 24;
  const m = t % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}`;
};

function bellCheck(text: string) {
  const base = listCheck([2, 3], 2, 120, "15, 20, 24")(text);
  if (base) return base;
  const list = nums(text);
  const L = lcmAll(list);
  if (L > 720) return `They meet only after ${fmt(L)} minutes. Try intervals with an LCM up to 720, like 15, 20, 24.`;
  if (L / Math.min(...list) > 60) return "One bell rings too often to draw. Try bigger intervals, like 15, 20, 24.";
  return null;
}

export function BellsDemo() {
  const [bells, setBells] = useState([15, 20, 24]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const L = lcmAll(bells);
  const steps = useStepPlayer(bells.length + 1, "last", 900);
  const at = steps.index;
  const tones = ["main", "alt", "alt2"];
  const lines = [
    ...bells.map((x, i) => `Bell ${i + 1} rings every ${x} minutes: ${Array.from({ length: Math.min(4, L / x) }, (_, k) => clock((k + 1) * x)).join(", ")}${L / x > 4 ? ", …" : ""}`.replace(/\.?$/, ".")),
    `${bells.map((x) => `${x} = ${factorStr(x)}`).join(", ")}. LCM = ${lcmStr(bells)} = ${L} minutes, so all ring together at ${clock(L)}`,
  ];
  const isDefault = bells.join() === "15,20,24";

  return (
    <>
      <DemoFrame
        title="Bells: 15, 20 and 24 minutes"
        caption="Each bell makes a mark every time it rings, starting together at 9:00 a.m. The first time all the marks line up is the LCM of the intervals: 120 minutes, at 11:00 a.m."
        controls={
          <>
            <TryOwn label="Intervals (minutes)" value={bells.join(", ")} onValue={(v) => { setBells(nums(v)); replay.replay(); }} check={bellCheck} maxLength={14} examples={[{ value: "15, 20, 24" }, { value: "15, 20" }, { value: "20, 24" }]} />
            <PredictHint spec={{ question: "15, 20 and 24 minutes. After how long do all three ring together again?", options: ["120 minutes", "60 minutes", "59 minutes"], answer: 0, explain: "LCM = 2³ × 3 × 5 = 120." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: the bells next ring together after ${L} minutes, at ${clock(L)}`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${bells.join()}-${replay.key}`}>
          <QBar>
            <p>Timeline from 9:00 a.m.</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here we need the LCM: the meeting time must be a multiple of every interval, so it takes the highest power of each prime{at >= bells.length ? ` (${lcmStr(bells)})` : ""}.</SameIdea>
          <div className="qh-bells" data-proof="timeline">
            {bells.map((x, i) =>
              i <= at ? (
                <div key={i} className="qh-bell-row">
                  <span className="qh-bell-name">🔔 {x} min</span>
                  <div className="qh-track">
                    {Array.from({ length: L / x + 1 }, (_, k) => (
                      <span key={k} className={`qh-mark is-${k * x === L && at >= bells.length ? "ok" : k === 0 ? "ok" : tones[i]}`} style={{ left: `${((k * x) / L) * 100}%`, animationDelay: `${Math.min(k, 20) * 40}ms` }} title={clock(k * x)} />
                    ))}
                  </div>
                </div>
              ) : null,
            )}
            <div className="qh-bell-row is-axis">
              <span className="qh-bell-name" />
              <div className="qh-axis">
                <small style={{ left: "0%" }}>9:00</small>
                <small style={{ left: "50%" }}>{clock(L / 2).replace(/ .*/, "")}</small>
                <small style={{ left: "100%" }} className={at >= bells.length ? "is-ok" : undefined}>{clock(L).replace(/ .*/, "")}</small>
              </div>
            </div>
            {at >= bells.length ? <span className="qh-meet" aria-hidden="true" /> : null}
          </div>
          {at >= bells.length ? <PowerTable list={bells} show={["lcm"]} proof="powers" caption={`Highest power of each prime: ${lcmStr(bells)} = ${L}. A smaller time would miss a power, so some bell would not ring then.`} /> : null}
          {at >= bells.length ? (
            <QResult proof="answer">
              LCM = {lcmStr(bells)} = <b>{L} min</b> → together at <b>{clock(L)}</b>
            </QResult>
          ) : (
            <QResult state="wait">together again at … ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Ring the bells" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-bells"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", context: "Three bells ring every 15, 20 and 24 minutes. They all ring together at 9:00 a.m.", prompt: "Why use the LCM for the bells?", options: ["They meet at a multiple of all three intervals", "The HCF is too small"], answer: 0, explain: "The first common multiple is the LCM.", hint: "Where do all three rows have a mark?", proof: '[data-proof="timeline"]' },
          { kind: "choice", context: "Three bells ring every 15, 20 and 24 minutes. They all ring together at 9:00 a.m.", prompt: "LCM of 15, 20 and 24?", options: ["120", "7200", "60"], answer: 0, explain: "2³ × 3 × 5 = 120.", hint: "Highest power of each prime: 2³, 3, 5.", proof: '[data-proof="answer"]' },
          { kind: "choice", context: "Three bells ring every 15, 20 and 24 minutes. They all ring together at 9:00 a.m.", prompt: "They ring together at 9:00 a.m. Next time?", options: ["11:00 a.m.", "10:00 a.m.", "9:59 a.m."], answer: 0, explain: "The bells next ring together after LCM(15, 20, 24) = 120 minutes = 2 hours, at 11:00 a.m.", hint: "Read the green end of the axis.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Tiles on a floor (HCF) */

function floorCheck(text: string) {
  const parts = text.split(/[x×,\s]+/i).filter(Boolean);
  if (parts.length !== 2 || parts.some((p) => !/^\d+$/.test(p))) return "Type two lengths in cm, like 360 × 480.";
  const [w, h] = parts.map(Number);
  if (w < 50 || h < 50 || w > 2000 || h > 2000) return "Keep each side from 50 to 2,000 cm.";
  if (w % 10 || h % 10) return "Use lengths that are multiples of 10 cm, like 360 × 480.";
  return null;
}

export function TilesDemo() {
  const [floor, setFloor] = useState<[number, number]>([360, 480]);
  const [side, setSide] = useState(120);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [H, W] = floor;
  const best = gcd(H, W);
  const small = Math.max(10, Math.ceil(Math.sqrt((W * H) / 600) / 10) * 10);
  const s = Math.min(Math.max(side, small), Math.min(W, H));
  const cols = Math.floor(W / s);
  const rows = Math.floor(H / s);
  const fits = W % s === 0 && H % s === 0;
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const lines = [
    `${H} = ${factorStr(H)} and ${W} = ${factorStr(W)}.`,
    `HCF = ${hcfStr(floor)} = ${best} cm.`,
    `Tiles along ${H} cm: ${H} / ${best} = ${H / best}. Tiles along ${W} cm: ${W} / ${best} = ${W / best}.`,
    `Number of tiles = ${H / best} × ${W / best} = ${(H / best) * (W / best)}.`,
  ];
  const isDefault = H === 360 && W === 480 && s === 120;

  return (
    <>
      <DemoFrame
        title="Tiles: a 360 × 480 cm floor"
        caption="Move the slider to try square tiles. A tile fits with no cutting only when its side divides both lengths. The largest one that fits is the HCF: 120 cm, giving 3 × 4 = 12 tiles."
        controls={
          <>
            <Slider label="Tile side" unit=" cm" value={s} min={small} max={Math.min(W, H)} step={10} onChange={setSide} />
            <button type="button" className="button button-primary ai-run" onClick={() => { setSide(best); replay.replay(); }}>Largest tile that fits</button>
            <TryOwn label="Floor (cm)" value={`${H} × ${W}`} onValue={(v) => { const [x, y] = v.split(/[x×,\s]+/i).filter(Boolean).map(Number); setFloor([x, y]); setSide(gcd(x, y)); replay.replay(); }} check={floorCheck} maxLength={13} examples={[{ value: "360 × 480" }, { value: "240 × 360" }, { value: "300 × 450" }]} />
            <PredictHint spec={{ context: "A floor is 360 cm × 480 cm. We cover it with equal square tiles, with no gaps and no cut tiles.", question: "Will a 100 cm tile cover 360 × 480 exactly?", options: ["No, 100 does not divide 360 or 480", "Yes"], answer: 0, explain: "Only common factors of 360 and 480 fit." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: each tile is ${best} cm × ${best} cm, and ${(H / best) * (W / best)} tiles are needed.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${H}-${W}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{H} cm × {W} cm floor</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            Here we need the HCF: the tile side must go into both lengths, so it can only use the lowest power of each prime ({H} = {factorStr(H)}, {W} = {factorStr(W)}).
          </SameIdea>
          <figure className="qh-floor" data-proof="floor">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${cols} by ${rows} tiles of ${s} cm${fits ? ", fits exactly" : ", gaps left"}`}>
              <rect x={0} y={0} width={W} height={H} className="qh-floor-bg" />
              {Array.from({ length: rows }, (_, r) =>
                Array.from({ length: cols }, (_, c) => <rect key={`${r}-${c}`} x={c * s} y={r * s} width={s} height={s} className={`qh-tile${fits ? (s === best ? " is-best" : " is-fit") : ""}`} style={{ animationDelay: `${Math.min(r * cols + c, 30) * 15}ms` }} />),
              )}
              {W - cols * s > 0 ? <rect x={cols * s} y={0} width={W - cols * s} height={H} className="qh-gap" /> : null}
              {H - rows * s > 0 ? <rect x={0} y={rows * s} width={cols * s} height={H - rows * s} className="qh-gap" /> : null}
            </svg>
          </figure>
          {at >= 1 ? <PowerTable list={[H, W]} show={["hcf"]} proof="powers" caption={`Lowest power of each prime: ${hcfStr(floor)} = ${best} cm. Any bigger side would need a power one of the lengths does not have.`} /> : null}
          {fits ? (
            <QResult state={s === best ? "ok" : "wait"} proof="answer">
              {s} cm fits: {rows} × {cols} = <b>{rows * cols}</b> tiles{s === best ? " · the largest (HCF)" : ` · a larger tile (${best} cm) also fits`}
            </QResult>
          ) : (
            <QResult state="bad">
              {s} cm leaves gaps (red): {H % s ? `${H} ÷ ${s} has remainder ${H % s}` : ""}{H % s && W % s ? "; " : ""}{W % s ? `${W} ÷ ${s} has remainder ${W % s}` : ""}
            </QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Work out the largest tile" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-tiles"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", context: "A floor is 360 cm × 480 cm. We cover it with equal square tiles, with no gaps and no cut tiles.", prompt: "Why is the tile side the HCF?", options: ["It must divide both lengths exactly, and be as large as possible", "It must be a multiple of both lengths"], answer: 0, explain: "The largest common divisor of 360 and 480 is 120.", hint: "Try 100 cm on the slider: where are the gaps?", proof: '[data-proof="floor"]' },
          { kind: "choice", context: "A floor is 360 cm × 480 cm. We cover it with equal square tiles, with no gaps and no cut tiles.", prompt: "HCF(360, 480)?", options: ["120", "60", "1440"], answer: 0, explain: "2³ × 3 × 5 = 120.", hint: "Press Largest tile that fits.", proof: '[data-proof="answer"]' },
          { kind: "choice", context: "A floor is 360 cm × 480 cm. We cover it with equal square tiles, with no gaps and no cut tiles.", prompt: "How many 120 cm tiles?", options: ["12", "7", "16"], answer: 0, explain: "360 / 120 = 3 and 480 / 120 = 4: 3 × 4 = 12.", hint: "Count rows × columns.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Fractions and decimals (with the ribbons picture) */

type Frac = { n: number; d: number; from?: string; raw?: string };

function parseFracs(text: string): Frac[] {
  return text
    .split(/[,\s]+/)
    .filter(Boolean)
    .map((t) => {
      if (t.includes("/")) {
        const [n, d] = t.split("/").map(Number);
        const g = gcd(n, d);
        return { n: n / g, d: d / g, raw: t, from: g > 1 ? `${t} = ${n / g}/${d / g}` : undefined };
      }
      const places = (t.split(".")[1] ?? "").length;
      const D = 10 ** places;
      const N = Math.round(Number(t) * D);
      const g = gcd(N, D);
      return { n: N / g, d: D / g, raw: t, from: `${t} = ${N}/${D}${g > 1 ? ` = ${N / g}/${D / g}` : ""}` };
    });
}

function fracCheck(text: string) {
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length < 2 || parts.length > 4) return "Type 2 to 4 fractions or decimals with commas, like 2/9, 4/15, 8/21.";
  for (const p of parts) {
    if (!/^\d{1,4}\/\d{1,4}$/.test(p) && !/^\d{1,3}(\.\d{1,2})?$/.test(p)) return `“${p}” is not a fraction like 4/15 or a decimal like 1.5.`;
    if (/\/0+$/.test(p)) return "A denominator cannot be 0.";
    if (Number(p.split("/")[0]) === 0) return "Use numbers bigger than 0.";
  }
  return null;
}

const show = (n: number, d: number) => (d === 1 ? String(n) : `${n}/${d}`);

export function FractionsDemo() {
  const [text, setText] = useState("2/9, 4/15, 8/21");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const fr = parseFracs(text);
  const decimals = fr.every((f) => !f.raw?.includes("/"));
  const ns = fr.map((f) => f.n);
  const ds = fr.map((f) => f.d);
  const hn = gcdAll(ns), ln = lcmAll(ns), hd = gcdAll(ds), ld = lcmAll(ds);
  const hg = gcd(hn, ld), lg = gcd(ln, hd);
  const H = { n: hn / hg, d: ld / hg };
  const L = { n: ln / lg, d: hd / lg };
  const steps = useStepPlayer(5, "last", 1000);
  const at = steps.index;
  const conv = fr.filter((f) => f.from).map((f) => f.from);
  const lines = [
    conv.length ? `${conv.join("; ")}.` : `${fr.map((f) => show(f.n, f.d)).join(", ")} are already in lowest terms.`,
    `Numerators: ${ns.join(", ")}. HCF = ${hn} and LCM = ${ln}.`,
    `Denominators: ${ds.map((d) => (d > 1 ? `${d} = ${factorStr(d)}` : "1")).join(", ")}. HCF = ${hd} and LCM = ${ld === 1 ? 1 : `${lcmStr(ds)} = ${ld}`}.`,
    `HCF of the fractions = HCF(numerators) / LCM(denominators) = ${hn} / ${ld}${hg > 1 ? ` = ${show(H.n, H.d)}` : ""}${decimals ? ` = ${fmt(H.n / H.d)}` : ""}.`,
    `LCM of the fractions = LCM(numerators) / HCF(denominators) = ${ln} / ${hd}${lg > 1 || L.d === 1 ? ` = ${show(L.n, L.d)}` : ""}${decimals && L.d !== 1 ? ` = ${fmt(L.n / L.d)}` : ""}.`,
  ];
  const pieces = fr.map((f) => (f.n * H.d) / (f.d * H.n));
  const maxLen = Math.max(...fr.map((f) => f.n / f.d));
  const isDefault = text === "2/9, 4/15, 8/21";

  return (
    <>
      <DemoFrame
        title="HCF and LCM of fractions: 2/9, 4/15, 8/21"
        caption="Numerators and denominators are worked separately. The HCF uses the HCF on top and the LCM below; the LCM uses the LCM on top and the HCF below. Decimals such as the ribbons 0.6, 1.5, 2.4 m become fractions first."
        controls={
          <>
            <TryOwn label="Fractions or decimals" value={text} onValue={(t) => { setText(t); replay.replay(); }} check={fracCheck} maxLength={30} examples={[{ value: "2/9, 4/15, 8/21" }, { value: "0.6, 1.5, 2.4", label: "Ribbons 0.6, 1.5, 2.4" }, { value: "3/5, 3/2, 12/5" }]} />
            <PredictHint spec={{ question: "For the HCF of fractions, which goes on the bottom?", options: ["LCM of the denominators", "HCF of the denominators", "Product of the denominators"], answer: 0, explain: "HCF = HCF(numerators) / LCM(denominators)." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: HCF = ${show(H.n, H.d)} and LCM = ${show(L.n, L.d)}.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${text}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{fr.map((f) => f.raw).join(", ")}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here the same two rules run on the top and the bottom. The HCF piece must fit into each fraction: small top (HCF), big bottom (LCM). The LCM must be a whole number of each: big top (LCM), small bottom (HCF).</SameIdea>
          <div className="qa-table-wrap">
            <table className="qa-table qh-frac-table" data-proof="table">
              <thead>
                <tr><th scope="col"></th>{fr.map((f, i) => <th key={i} scope="col">{at >= 0 ? show(f.n, f.d) : f.raw}</th>)}<th scope="col">HCF</th><th scope="col">LCM</th></tr>
              </thead>
              <tbody>
                <tr className={at === 1 ? "is-look" : undefined}><th scope="row">top</th>{ns.map((n, i) => <td key={i}>{n}</td>)}<td className={at >= 1 ? "is-ok" : undefined}>{at >= 1 ? hn : "?"}</td><td className={at >= 1 ? "is-main" : undefined}>{at >= 1 ? ln : "?"}</td></tr>
                <tr className={at === 2 ? "is-look" : undefined}><th scope="row">bottom</th>{ds.map((d, i) => <td key={i}>{d}</td>)}<td className={at >= 2 ? "is-main" : undefined}>{at >= 2 ? hd : "?"}</td><td className={at >= 2 ? "is-ok" : undefined}>{at >= 2 ? ld : "?"}</td></tr>
              </tbody>
            </table>
          </div>
          <div className="qa-two">
            <div className={`qa-box ${at === 3 ? "is-look" : "is-ok"}`} data-proof="hcf">
              <p className="qa-box-label">HCF = HCF(top) / LCM(bottom)</p>
              <p className="qa-big">{at >= 3 ? <>{hn} / {ld} = <b>{show(H.n, H.d)}</b>{decimals ? ` = ${fmt(H.n / H.d)}` : ""}</> : "?"}</p>
            </div>
            <div className={`qa-box ${at === 4 ? "is-look" : "is-main"}`} data-proof="lcm">
              <p className="qa-box-label">LCM = LCM(top) / HCF(bottom)</p>
              <p className="qa-big">{at >= 4 ? <>{ln} / {hd} = <b>{show(L.n, L.d)}</b>{decimals && L.d !== 1 ? ` = ${fmt(L.n / L.d)}` : ""}</> : "?"}</p>
            </div>
          </div>
          {decimals && at >= 3 && pieces.every((p) => Number.isInteger(p) && p <= 40) ? (
            <div className="qh-ribbons" data-proof="ribbons">
              <p className="qa-box-label">Ribbons cut into {fmt(H.n / H.d)} m pieces</p>
              {fr.map((f, i) => (
                <div key={i} className="qh-ribbon-row">
                  <span className="qh-ribbon-name">{f.raw} m</span>
                  <div className="qh-ribbon" style={{ width: `calc(${((f.n / f.d) / maxLen) * 100}% - 5.5em)` }}>
                    {Array.from({ length: pieces[i] }, (_, k) => <i key={k} style={{ animationDelay: `${k * 50}ms` }} />)}
                  </div>
                  <span className="qh-ribbon-count">{pieces[i]}</span>
                </div>
              ))}
            </div>
          ) : null}
          {at >= 4 ? <QResult proof="answer">HCF = <b>{show(H.n, H.d)}</b> · LCM = <b>{show(L.n, L.d)}</b></QResult> : <QResult state="wait">HCF = ? · LCM = ?</QResult>}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Work out the fraction HCF and LCM" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-fractions"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "HCF of 2/9, 4/15, 8/21?", options: ["2/315", "2/3", "8/315"], answer: 0, explain: "HCF(2, 4, 8) / LCM(9, 15, 21) = 2 / 315.", hint: "HCF on top, LCM below.", proof: '[data-proof="hcf"]' },
          { kind: "choice", prompt: "LCM of 2/9, 4/15, 8/21?", options: ["8/3", "8/315", "2/3"], answer: 0, explain: "LCM(2, 4, 8) / HCF(9, 15, 21) = 8 / 3.", hint: "LCM on top, HCF below.", proof: '[data-proof="lcm"]' },
          { kind: "choice", context: "Three ribbons are 0.6 m, 1.5 m and 2.4 m long. We cut all three into pieces of the same length, with nothing left over.", prompt: "Ribbons 0.6, 1.5, 2.4 m: greatest equal piece?", options: ["0.3 m", "0.6 m", "12 m"], answer: 0, explain: "3/5, 3/2, 12/5 → HCF(3, 3, 12) / LCM(5, 2, 5) = 3/10 = 0.3 m.", hint: "Try the ribbons chip.", proof: '[data-proof="hcf"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Common multiples vs product */

export function CommonMultiplesDemo() {
  const [pair, setPair] = useState<[number, number]>([4, 6]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [a, b] = pair;
  const L = lcm(a, b);
  const P = a * b;
  const coprime = gcd(a, b) === 1;
  const limit = Math.min(2 * P, 30 * Math.min(a, b));
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const counter = coprime ? null : L;
  const lines = [
    `Multiples of ${a}: ${Array.from({ length: 6 }, (_, k) => a * (k + 1)).join(", ")}, …`,
    `Multiples of ${b}: ${Array.from({ length: 6 }, (_, k) => b * (k + 1)).join(", ")}, …`,
    `Common multiples: ${Array.from({ length: Math.floor(limit / L) }, (_, k) => L * (k + 1)).join(", ")}: the multiples of LCM(${a}, ${b}) = ${lcmStr(pair)} = ${L}.`,
    coprime ? `${a} and ${b} are co-prime, so LCM = ${a} × ${b} = ${P}: here the product works.` : `${a} = ${factorStr(a)} and ${b} = ${factorStr(b)} share a factor, so LCM = ${L}, not ${P}. Counter-example: ${L} is a multiple of ${a} and ${b}, but not of ${P}.`,
  ];
  const tone = (x: number) => (at >= 2 && x % L === 0 ? (x % P === 0 ? "ok" : "look") : undefined);
  const row = (k: number) => Array.from({ length: Math.floor(limit / k) }, (_, i) => k * (i + 1)).map((x) => ({ text: x, tone: tone(x), key: x, proof: x === counter ? "counter" : undefined }));
  const isDefault = a === 4 && b === 6;

  return (
    <>
      <DemoFrame
        title="Common multiples of 4 and 6"
        caption="List the multiples of each number. The common ones (amber and green) are exactly the multiples of the LCM, 12. Only the green ones are multiples of 4 × 6 = 24, so 12 is a counter-example."
        controls={
          <>
            <TryOwn label="Two numbers" value={`${a}, ${b}`} onValue={(v) => { const [x, y] = nums(v); setPair([x, y]); replay.replay(); }} check={listCheck([2, 2], 2, 30, "4, 6")} maxLength={7} examples={[{ value: "4, 6" }, { value: "4, 10" }, { value: "8, 9" }]} />
            <PredictHint spec={{ question: "Is 12 a common multiple of 4 and 6?", options: ["Yes, and it is not a multiple of 24", "No"], answer: 0, explain: "12 = 4 × 3 = 6 × 2." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + (coprime ? "" : `\nFinal answer: a common multiple of ${a} and ${b} must be a multiple of ${L}, not of ${P}.`)} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${a}-${b}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">LCM({a}, {b}) = {at >= 2 ? L : "?"} · {a} × {b} = {P}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here we compare the LCM with the product: the LCM takes the highest power of each prime, but {a} × {b} adds the powers, so a shared prime is counted twice.</SameIdea>
          <div className="qa-box is-main" data-proof="rows">
            <p className="qa-box-label">Multiples of {a}</p>
            <QChips label={`Multiples of ${a}`} items={row(a)} />
            {at >= 1 ? (
              <>
                <p className="qa-box-label">Multiples of {b}</p>
                <QChips label={`Multiples of ${b}`} items={row(b)} />
              </>
            ) : null}
          </div>
          {at >= 2 ? (
            <div className="qa-row qa-note">
              <span className="qa-chip is-look">common, not × {P}</span>
              <span className="qa-chip is-ok">common and × {P}</span>
            </div>
          ) : null}
          {at >= 3 ? (
            <PowerTable
              list={[a, b]}
              show={["lcm", "sum"]}
              proof="powers"
              caption={coprime ? `No prime is shared, so highest = added in every row: LCM = ${a} × ${b} = ${P}.` : `Red cells: a shared prime gets its powers added in ${a} × ${b}, more than the LCM needs. That is why ${P} is ${P / L} times the LCM ${L}.`}
            />
          ) : null}
          {at >= 3 ? (
            coprime ? (
              <QResult proof="answer">co-prime → LCM = product = <b>{P}</b></QResult>
            ) : (
              <QResult state="bad" proof="answer">
                Claim false: <b>{L}</b> is common to {a} and {b}, but {L} ÷ {P} is not whole
              </QResult>
            )
          ) : (
            <QResult state="wait">must every common multiple be a multiple of {P}?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Compare common multiples with the product" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-common"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "Every common multiple of 4 and 6 is a multiple of…", options: ["12", "24", "2"], answer: 0, explain: "LCM(4, 6) = 2² × 3 = 12.", hint: "Look at the first amber chip.", proof: '[data-proof="rows"]' },
          { kind: "choice", context: "Riya says: since 4 × 6 = 24, every common multiple of 4 and 6 must be a multiple of 24.", prompt: "Which number shows Riya's claim is false?", options: ["12", "24", "48"], answer: 0, explain: "12 is a multiple of 4 and 6, but not of 24.", hint: "Find a common multiple that is amber, not green.", proof: '[data-proof="rows"]' },
          { kind: "choice", prompt: "When is the LCM equal to the product a × b?", options: ["When a and b are co-prime", "Always", "When a and b are even"], answer: 0, explain: "Try 8, 9: co-prime, LCM = 72 = 8 × 9.", hint: "Try the 8, 9 chip.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 7. Largest number leaving the same remainder */

function remParse(text: string) {
  const m = text.match(/^\s*([\d,\s]+?)\s*r\s*(\d+)\s*$/i);
  if (!m) return null;
  return { list: nums(m[1]), r: Number(m[2]) };
}

function remCheck(text: string) {
  const p = remParse(text);
  if (!p) return "Type the numbers, then r and the remainder, like 245, 1029 r 5.";
  if (p.list.length < 2 || p.list.length > 3) return "Use 2 or 3 numbers, like 245, 1029 r 5.";
  if (p.list.some((n) => n < 2 || n > 100000)) return "Keep each number from 2 to 100,000.";
  if (p.list.some((n) => n <= p.r)) return "Each number must be bigger than the remainder.";
  const H = gcdAll(p.list.map((n) => n - p.r));
  if (H <= p.r) return `The HCF of the reduced numbers is ${H}, which is not bigger than the remainder ${p.r}, so no such divisor exists.`;
  if (Math.max(...p.list) / H > 80) return "The answer is too small to draw. Try 245, 1029 r 5.";
  return null;
}

export function SameRemainderDemo() {
  const [text, setText] = useState("245, 1029 r 5");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const { list, r } = remParse(text) ?? { list: [245, 1029], r: 5 };
  const red = list.map((n) => n - r);
  const H = gcdAll(red);
  const max = Math.max(...list);
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const lines = [
    `${list.map((n, i) => `${n} − ${r} = ${red[i]}`).join(" and ")}.`,
    `${red.map((n) => `${n} = ${factorStr(n)}`).join(" and ")}.`,
    `HCF = ${hcfStr(red)} = ${H}.`,
    `Check: ${list.map((n) => `${n} = ${H} × ${Math.floor(n / H)} + ${n % H}`).join(" and ")}.`,
  ];
  const isDefault = text === "245, 1029 r 5";

  return (
    <>
      <DemoFrame
        title="Same remainder: 245 and 1029, remainder 5"
        caption="Take the remainder 5 off each number first. The divisor then goes into 240 and 1024 exactly, so the largest one is HCF(240, 1024) = 16. The bars show 16-sized blocks with the 5 left over."
        controls={
          <>
            <TryOwn label="Numbers r remainder" value={text} onValue={(t) => { setText(t); replay.replay(); }} check={remCheck} maxLength={24} examples={[{ value: "245, 1029 r 5" }, { value: "245, 1029 r 0", label: "245, 1029 r 0" }]} />
            <PredictHint spec={{ context: "Find the largest number that divides 245 and 1029 and leaves remainder 5 each time.", question: "Which numbers does the divisor go into exactly?", options: ["240 and 1024", "245 and 1029", "250 and 1034"], answer: 0, explain: "Subtract the remainder 5 from each number." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: ${H}.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${text}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{list.join(", ")} · remainder {r}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            Here we need the HCF, after one extra step: take the remainder {r} off first ({red.join(", ")}), then keep the lowest power of each prime.
          </SameIdea>
          <div className="qa-two" data-proof="reduced">
            {list.map((n, i) => (
              <div key={i} className={`qa-box ${i === 0 ? "is-main" : i === 1 ? "is-alt" : "is-alt2"}`}>
                <p className="qa-box-label">{n} − {r}</p>
                <p className="qa-big"><b>{red[i]}</b>{at >= 1 ? <span className="qa-note"> = {factorStr(red[i])}</span> : null}</p>
              </div>
            ))}
          </div>
          {at >= 2 ? <p className="qa-big qd-line" data-proof="hcf">HCF = {hcfStr(red)} = <b>{H}</b></p> : null}
          {at >= 3 ? (
            <div className="qh-rem-bars" data-proof="bars">
              {list.map((n, i) => {
                const q = Math.floor(n / H);
                return (
                  <div key={i} className="qh-rem-row">
                    <span className="qh-ribbon-name">{n}</span>
                    <div className="qh-rem-bar" style={{ width: `calc(${(n / max) * 100}% - 4em)` }}>
                      <span className="qh-rem-blocks" style={{ width: `${((q * H) / n) * 100}%`, backgroundSize: `${100 / q}% 100%` }} title={`${q} blocks of ${H}`} />
                      {r ? <span className="qh-rem-left" style={{ width: `${(r / n) * 100}%` }} title={`remainder ${r}`} /> : null}
                    </div>
                    <span className="qa-mono qh-rem-text">{H} × {q} + {n % H}</span>
                  </div>
                );
              })}
            </div>
          ) : null}
          {at >= 3 ? <QResult proof="answer">largest divisor = <b>{H}</b>, remainder {r} each time ✓</QResult> : <QResult state="wait">largest divisor = ?</QResult>}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Find the largest divisor" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qhcf"
        conceptId="q-hc-remainder"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", context: "Find the largest number that divides 245 and 1029 and leaves remainder 5 each time.", prompt: "First step for remainder 5?", options: ["Subtract 5 from each number", "Add 5 to each number", "Divide each by 5"], answer: 0, explain: "The divisor goes exactly into 245 − 5 and 1029 − 5.", hint: "Look at the two top boxes.", proof: '[data-proof="reduced"]' },
          { kind: "choice", context: "Find the largest number that divides 245 and 1029 and leaves remainder 5 each time.", prompt: "HCF(240, 1024)?", options: ["16", "8", "32"], answer: 0, explain: "240 = 2⁴ × 3 × 5, 1024 = 2¹⁰ → 2⁴ = 16.", hint: "Lowest power of the only common prime, 2.", proof: '[data-proof="hcf"]' },
          { kind: "choice", context: "Find the largest number that divides 245 and 1029 and leaves remainder 5 each time.", prompt: "1029 = 16 × ? + 5", options: ["64", "63", "65"], answer: 0, explain: "16 × 64 = 1024, and 1024 + 5 = 1029.", hint: "Read the second bar's label.", proof: '[data-proof="bars"]' },
        ]}
      />
    </>
  );
}
