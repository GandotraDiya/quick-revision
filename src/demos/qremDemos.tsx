import { useState } from "react";
import { DemoFrame } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel, type Challenge, type PredictSpec } from "./genaiPractice";
import { QBar, QChips, QClock, QIdea, QLine, QResult, factorStr, fmt, lcmAll, modPow, powerCycle, pw, type LineMark } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

/* ----------------------------------------------------------------- maths */

/** The one idea behind every concept in this topic. */
const IDEA = "a remainder is what is left after removing whole groups of the divisor, so whole groups can always be thrown away";

/** "7 = 6 × 1 + 1": a number written as whole groups of m plus what is left over. */
const groupsOf = (x: bigint, m: number) => `${fmt(x)} = ${m} × ${fmt(x / BigInt(m))} + ${x % BigInt(m)}`;

/** Index into the list of powers (0 = base¹) that base^exp lands on, using the repeating part of the cycle. */
function cycleIndex(values: number[], start: number, exp: number) {
  if (exp - 1 < values.length) return exp - 1;
  const L = values.length - start;
  return start + ((exp - 1 - start) % L);
}

/** Clockwise angle (degrees) after visiting `positions` in order on a clock with m places. */
function clockwise(positions: number[], m: number) {
  if (!positions.length) return 0;
  let a = positions[0];
  for (let i = 1; i < positions.length; i++) a += (positions[i] - positions[i - 1] + m) % m;
  return (a / m) * 360;
}

const MOD_RE = /^\s*(\d{1,3})\s*\^\s*(\d{1,4})\s*mod\s*(\d{1,2})\s*$/i;
function modProblem(maxM: number) {
  return (text: string) => {
    const m = MOD_RE.exec(text);
    if (!m) return "Write it like 3^100 mod 7.";
    if (Number(m[2]) < 1) return "Use a power of 1 or more.";
    const d = Number(m[3]);
    if (d < 2 || d > maxM) return `Use a divisor from 2 to ${maxM}.`;
    if (Number(m[1]) < 1) return "Use a base of 1 or more.";
    return null;
  };
}

/** b^e worked out exactly, if it is small enough to show. */
function smallPower(b: number, e: number) {
  const v = BigInt(b) ** BigInt(e);
  return v < 10n ** 13n ? v : null;
}

/* ----------------------------------------------------------------- 1. Remainder clock (concepts: known power, remainder cycles) */

function RemainderClockView({
  conceptId,
  start,
  examples,
  title,
  caption,
  predict,
  challenges,
  here,
}: {
  conceptId: string;
  here: (x: { b: number; e: number; m: number; L: number; reachesOne: boolean; usePow: number }) => string;
  start: [number, number, number];
  examples: string[];
  title: string;
  caption: string;
  predict: PredictSpec;
  challenges: Challenge[];
}) {
  const [[b, e, m], setTriple] = useState(start);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const cyc = powerCycle(b, m);
  const V = cyc.values.length;
  const L = cyc.length;
  const idx = cycleIndex(cyc.values, cyc.start, e);
  const ans = modPow(b, e, m);
  const steps = useStepPlayer(V + 2, "last", 900);
  const at = steps.index;
  const hops = cyc.values.slice(0, Math.min(at + 1, V));
  const final = at >= V + 1;
  const handPos = final ? ans : hops[hops.length - 1];
  const angle = clockwise(final ? [...hops, ans] : hops, m);
  const pure = cyc.start === 0;
  const r = pure ? e % L : null;
  const usePow = pure ? (r === 0 ? L : r!) : idx + 1;
  const reachesOne = pure && cyc.values[L - 1] === 1;
  const exact = smallPower(b, usePow);
  const changed = b !== start[0] || e !== start[1] || m !== start[2];

  const listLine = cyc.values.map((v, i) => `${pw(b, i + 1)} ≡ ${v}`).join(", ") + ` (mod ${m}).`;
  const reduceLine = pure
    ? `${e} ÷ ${L} = ${Math.floor(e / L)} remainder ${r}${r === 0 ? ` → remainder 0 means the last term, ${pw(b, L)}` : ""}.`
    : `The remainders repeat every ${L} from ${pw(b, cyc.start + 1)} on, so ${pw(b, e)} lands on the same place as ${pw(b, usePow)}.`;
  const q = Math.floor(e / L);
  const bigPart = q > 1 ? `(${pw(b, L)})${pw("", q)}` : pw(b, L);
  const splitLine =
    reachesOne && e > L
      ? r === 0
        ? `${pw(b, e)} = ${bigPart} ≡ 1 (mod ${m}), because ${pw(b, L)} ≡ 1.`
        : `${pw(b, e)} = ${bigPart} × ${pw(b, r!)} ≡ 1 × ${pw(b, r!)} (mod ${m}), because ${pw(b, L)} ≡ 1.`
      : null;
  const exactLine = exact != null ? `${pw(b, usePow)} = ${fmt(exact)} = ${m} × ${fmt(exact / BigInt(m))} + ${ans}, so the remainder is ${ans}.` : `So ${pw(b, e)} ≡ ${pw(b, usePow)} ≡ ${ans} (mod ${m}).`;
  const captions = [
    ...cyc.values.map((v, i) =>
      i === cyc.start + L - 1
        ? `Step ${i + 1}: ${pw(b, i + 1)} ≡ ${v} (mod ${m}). The next power lands on ${cyc.values[cyc.start]} again, so the cycle length is ${L}.`
        : `Step ${i + 1}: ${pw(b, i + 1)} ≡ ${v} (mod ${m}). Multiply by ${b} and take the remainder to hop to the next place.`,
    ),
    `Step ${V + 1}: ${reduceLine}`,
    `Step ${V + 2}: ${pw(b, e)} ≡ ${pw(b, usePow)} ≡ ${ans} (mod ${m}).`,
  ];

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn
              label="Your power (base^power mod m)"
              value={`${b}^${e} mod ${m}`}
              onValue={(v) => { const x = MOD_RE.exec(v)!; setTriple([Number(x[1]), Number(x[2]), Number(x[3])]); replay.replay(); }}
              check={modProblem(12)}
              maxLength={20}
              examples={examples.map((v) => { const x = MOD_RE.exec(v)!; return { value: v, label: `${pw(x[1], x[2])} mod ${x[3]}` }; })}
            />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={steps.moved || changed} />
          </>
        }
        footer={<PromptPanel label="Working" code={[listLine + (reachesOne ? ` The cycle length is ${L}.` : ""), reduceLine, splitLine, exactLine, `Check (exact, BigInt): ${pw(b, e)} mod ${m} = ${ans}`].filter(Boolean).join("\n")} highlights={final ? [`mod ${m} = ${ans}`] : []} />}
      >
        <div className="qa">
          <QBar>
            <p>
              A clock with {m} places: the remainders 0 to {m - 1}
            </p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} label="↻ Replay the hops" />
          </QBar>
          <QIdea idea={IDEA}>{here({ b, e, m, L, reachesOne, usePow })}</QIdea>
          <div className="qa-two">
            <QClock
              labels={Array.from({ length: m }, (_, i) => i)}
              active={handPos}
              angle={angle}
              visited={hops}
              good={final ? ans : null}
              label={`Remainders of powers of ${b} on a ${m}-place clock: ${hops.join(", ")}`}
              centre={`powers of ${b} hop: ${hops.join(" → ")}`}
              proof="clock"
            />
            <div className="qa-box" data-proof="cycle">
              <p className="qa-box-label">Remainder cycle (length {L})</p>
              <QChips label="Powers and remainders" items={cyc.values.map((v, i) => ({ text: <>{pw(b, i + 1)}<small>≡</small>{v}</>, tone: i <= at && i < V ? (i === at ? "look" : final && i === idx ? "ok" : "main") : final && i === idx ? "ok" : "faint", key: i }))} />
              {at < V ? (
                <p className="qa-note" data-proof="hop">
                  {at === 0 ? (
                    <>
                      {groupsOf(BigInt(b), m)}: drop the whole groups, keep <b>{cyc.values[0]}</b>.
                    </>
                  ) : (
                    <>
                      Next power = last remainder × {b}: {cyc.values[at - 1]} × {b} = {groupsOf(BigInt(cyc.values[at - 1] * b), m)}. Drop the groups, keep <b>{cyc.values[at]}</b>.
                    </>
                  )}
                </p>
              ) : null}
              {at >= V && splitLine ? <p className="qa-note">{splitLine}</p> : null}
              {at >= V ? (
                <p className="qa-big" data-proof="reduce">
                  {pure ? <>{e} ÷ {L} = {Math.floor(e / L)} <b>r {r}</b></> : <>→ {pw(b, usePow)}</>}
                </p>
              ) : null}
            </div>
          </div>
          {final ? (
            <QResult proof="answer">
              {pw(b, e)} ≡ <b>{ans}</b> (mod {m})
            </QResult>
          ) : (
            <QResult state="wait">{pw(b, e)} ≡ ? (mod {m})</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Hop round the remainder clock" />
        </div>
      </DemoFrame>
      <PracticeDock topicId="qrem" conceptId={conceptId} revealed={steps.moved || changed} items={challenges} />
    </>
  );
}

export function KnownPowerDemo() {
  return (
    <RemainderClockView
      conceptId="q-rm-known"
      here={({ b, e, m, L, reachesOne, usePow }) =>
        reachesOne && e > L
          ? `Here ${pw(b, L)} is whole groups of ${m} plus 1, so it acts like 1 and drops out${usePow === L ? `: ${pw(b, e)} is only copies of it, so it acts like 1.` : `: only ${pw(b, usePow)} is left to divide.`}`
          : `Here every power keeps only its remainder after the groups of ${m} are thrown away.`
      }
      start={[5, 10, 7]}
      examples={["5^10 mod 7", "3^100 mod 7", "3^45 mod 8"]}
      title="5¹⁰ mod 7, using 5⁶ ≡ 1"
      caption="Each hop multiplies the last remainder by 5 and throws away the whole groups of 7. The hops come back to 1 at 5⁶, so 5⁶ is whole groups of 7 plus 1: it acts like 1. So 5¹⁰ = 5⁶ × 5⁴ ≡ 1 × 5⁴, and only 5⁴ = 625 is left to divide."
      predict={{ question: "5⁶ ≡ 1 (mod 7). 5¹⁰ ≡ 1 × 5⁴. What is 625 mod 7?", options: ["2", "4", "1"], answer: 0, explain: "625 = 7 × 89 + 2." }}
      challenges={[
        { kind: "choice", prompt: "5¹⁰ = 5⁶ × 5⁴. Since 5⁶ ≡ 1 (mod 7), 5¹⁰ ≡ …", options: ["5⁴", "5⁶", "1"], answer: 0, explain: "1 × 5⁴ = 5⁴.", hint: "Multiplying by something ≡ 1 changes nothing.", proof: '[data-proof="cycle"]' },
        { kind: "choice", prompt: "625 = 7 × 89 + ?", options: ["2", "5", "6"], answer: 0, explain: "7 × 89 = 623, and 625 − 623 = 2.", hint: "Work out 7 × 89 first.", proof: '[data-proof="answer"]' },
        { kind: "choice", context: "A clock has 7 places, 0 to 6, for the remainders on division by 7. For 5¹, 5², 5³, … the hand points at each power's remainder when divided by 7.", prompt: "Where does the hand stop for 5⁶ on the 7-place clock?", options: ["1", "6", "0"], answer: 0, explain: "The remainders of 5¹ to 5⁶ on division by 7 are 5, 4, 6, 2, 3, 1, so 5⁶ ≡ 1 (mod 7) and the hand stops at 1.", hint: "Step through the six hops.", proof: '[data-proof="clock"]' },
      ]}
    />
  );
}

export function RemainderCycleDemo() {
  return (
    <RemainderClockView
      conceptId="q-rm-cycles"
      here={({ b, m, L }) => `Here each power is the last remainder × ${b}, with the groups of ${m} thrown away. Only ${m} remainders exist, so they must repeat: every ${L} here.`}
      start={[3, 100, 7]}
      examples={["3^100 mod 7", "5^10 mod 7", "3^45 mod 8"]}
      title="Remainder clock: 3¹⁰⁰ mod 7"
      caption="Each hop multiplies the last remainder by 3 and throws away the whole groups of 7, giving the remainder cycle 3, 2, 6, 4, 5, 1. There are only 7 places, so the hops must repeat. Then the big exponent is reduced: 100 ÷ 6 = 16 remainder 4, so 3¹⁰⁰ ≡ 3⁴ ≡ 4."
      predict={{ question: "The cycle 3, 2, 6, 4, 5, 1 has length 6, and 100 ÷ 6 leaves remainder 4. So 3¹⁰⁰ mod 7 = ?", options: ["4", "6", "1"], answer: 0, explain: "3¹⁰⁰ ≡ 3⁴ ≡ 4 (mod 7)." }}
      challenges={[
        { kind: "choice", prompt: "What is the cycle length of the remainders of 3ⁿ (mod 7)?", options: ["6", "4", "7"], answer: 0, explain: "3, 2, 6, 4, 5, 1, and then it repeats.", hint: "Count the hops before the hand lands on 3 again.", proof: '[data-proof="cycle"]' },
        { kind: "choice", prompt: "100 ÷ 6 = ?", options: ["16 remainder 4", "16 remainder 2", "17 remainder 0"], answer: 0, explain: "6 × 16 = 96, and 100 − 96 = 4.", hint: "6 × 16 = 96.", proof: '[data-proof="cycle"]' },
        { kind: "choice", context: "The remainders of 3¹, 3², 3³, … on division by 7 go 3, 2, 6, 4, 5, 1 and then repeat. 100 ÷ 6 leaves remainder 4.", prompt: "So 3¹⁰⁰ mod 7 = ?", options: ["4", "3", "5"], answer: 0, explain: "Remainder 4 means the 4th term of 3, 2, 6, 4, 5, 1, so 3¹⁰⁰ ≡ 3⁴ ≡ 4 (mod 7).", hint: "Read the 4th chip in the cycle.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. The ±1 shortcut */

export function PlusMinusDemo() {
  const [[b, e, m], setTriple] = useState<[number, number, number]>([7, 100, 6]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const r = b % m;
  const sign = r === 1 ? 1 : r === m - 1 ? -1 : 0;
  const k = sign === 1 ? (b - 1) / m : (b + 1) / m;
  const ans = modPow(b, e, m);
  const even = e % 2 === 0;
  const steps = useStepPlayer(4, "last", 1100);
  const at = steps.index;
  const S = sign === -1 ? "−1" : "1";
  const writeLine = k === 0 && sign === 1 ? `${b} ≡ 1 (mod ${m}).` : sign === 0 ? `${b} ≡ ${r} (mod ${m}), which is neither 1 nor −1.` : `${b} = ${k > 1 ? `${k} × ${m}` : m} ${sign === 1 ? "+" : "−"} 1, so ${b} ≡ ${S} (mod ${m}).`;
  const powerLine = sign === 0 ? "The shortcut does not apply here; use a remainder cycle instead." : sign === 1 ? `Then ${pw(b, e)} ≡ ${pw(1, e)} = 1.` : `Then ${pw(b, e)} ≡ (−1)${pw("", e)} = ${even ? "1" : "−1"}, since ${e} is ${even ? "even" : "odd"}.`;
  const finalLine =
    sign === -1 && !even ? `−1 ≡ ${m - 1} (mod ${m}), so the remainder is ${m - 1}.` : sign === 0 ? `Exact remainder: ${pw(b, e)} mod ${m} = ${ans}.` : `The remainder is 1${ans === 1 ? `, so ${pw(b, e)} − 1 is divisible by ${m}` : ""}.`;
  const captions = [
    sign === 0 ? `Step 1: ${b} leaves remainder ${r} on division by ${m}: not one step either side of 0.` : `Step 1: ${b} is one step ${sign === 1 ? "after" : "before"} a multiple of ${m}: ${b} ≡ ${S}.`,
    `Step 2: if a ≡ r (mod m), then aⁿ ≡ rⁿ. So ${pw(b, e)} ≡ ${sign === 0 ? pw(r, e) : sign === 1 ? pw(1, e) : `(−1)${pw("", e)}`}.`,
    sign === 0 ? "Step 3: this needs a remainder cycle, not the ±1 shortcut." : sign === 1 ? "Step 3: 1 to any power is 1." : `Step 3: ${e} is ${even ? "even, so (−1) to it is 1" : "odd, so (−1) to it is −1"}.`,
    `Step 4: ${finalLine}`,
  ];
  // The first few powers, worked out exactly, as whole groups of m plus what is left over.
  const small = [1, 2, 3, 4].map((n) => {
    const v = BigInt(b) ** BigInt(n);
    const left = Number(v % BigInt(m));
    const like = sign === 0 ? String(left) : sign === 1 || n % 2 === 0 ? "1" : "−1";
    return { n, v, like };
  });

  return (
    <>
      <DemoFrame
        title="The ±1 shortcut"
        caption="Write the base as whole groups of the divisor + 1 or − 1 (7 = 6 + 1). The groups can be thrown away, so the base acts like 1 or −1. The table checks this on small powers: 7, 49, 343, 2401 all leave 1. For −1, an even power gives 1 and an odd power gives −1, which is divisor − 1."
        controls={
          <>
            <TryOwn
              label="Your power (base^power mod m)"
              value={`${b}^${e} mod ${m}`}
              onValue={(v) => { const x = MOD_RE.exec(v)!; setTriple([Number(x[1]), Number(x[2]), Number(x[3])]); replay.replay(); }}
              check={modProblem(12)}
              maxLength={20}
              examples={[{ value: "7^100 mod 6", label: "7¹⁰⁰ mod 6" }, { value: "5^40 mod 6", label: "5⁴⁰ mod 6" }, { value: "2^60 mod 3", label: "2⁶⁰ mod 3" }]}
            />
            <PredictHint spec={{ question: "5 = 6 − 1. What is 5⁴¹ mod 6?", options: ["1", "5", "0"], answer: 1, explain: "41 is odd, so 5⁴¹ ≡ −1 ≡ 5." }} guess={guess} onGuess={setGuess} revealed={steps.moved || b !== 7} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${writeLine}\n${powerLine}\n${finalLine}\nCheck (exact, BigInt): ${pw(b, e)} mod ${m} = ${ans}`} highlights={at >= 3 ? [finalLine] : []} />}
      >
        <div className="qa" key={`${b}-${e}-${m}-${replay.key}`}>
          <QBar>
            <p>Where {b} sits on a {m}-place clock</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <QIdea idea={IDEA}>
            {sign === 0
              ? `Here ${b} = ${Math.floor(b / m)} groups of ${m} + ${r}. The leftover ${r} is not 1 or −1, so this shortcut does not help.`
              : `Here ${b} is ${k} group${k === 1 ? "" : "s"} of ${m} ${sign === 1 ? "+" : "−"} 1. Throw the groups away and ${b} acts like ${S}, so ${pw(b, e)} acts like ${sign === 1 ? pw(1, e) : `(−1)${pw("", e)}`}.`}
          </QIdea>
          <div className="qa-two">
            <QClock
              labels={Array.from({ length: m }, (_, i) => i)}
              active={r}
              visited={[0]}
              angle={sign === -1 ? -360 / m : undefined}
              good={at >= 3 ? ans : null}
              label={`${b} leaves remainder ${r} when divided by ${m}`}
              centre={sign === 0 ? `${b} ≡ ${r}` : `${b} is one step ${sign === 1 ? "after" : "before"} 0 → ${b} ≡ ${S}`}
              proof="clock"
            />
            <div className="qa-box" data-proof="parity">
              <p className="qa-box-label">Check with small powers: throw away the groups of {m}</p>
              <div className="qa-table-wrap">
                <table className="qa-table">
                  <thead>
                    <tr>
                      <th scope="col">Power</th>
                      <th scope="col">Groups of {m} + left over</th>
                      <th scope="col">Acts like</th>
                    </tr>
                  </thead>
                  <tbody>
                    {small.map((row) => (
                      <tr key={row.n} className={at >= 2 && sign !== 0 && row.n % 2 === e % 2 ? "is-look" : undefined}>
                        <td>{pw(b, row.n)}</td>
                        <td className="qa-mono">{groupsOf(row.v, m)}</td>
                        <td className={sign !== 0 && row.like === "1" ? "is-ok" : undefined}>{row.like}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {at >= 2 && sign !== 0 ? (
                <p className="qa-big">
                  {sign === 1 ? pw(1, e) : `(−1)${pw("", e)}`} = <b>{sign === 1 || even ? "1" : "−1"}</b>
                </p>
              ) : null}
              <p className="qa-note">
                {sign === 0
                  ? `${b} ≡ ${r}, so the ±1 shortcut does not help. Try 7^100 mod 6.`
                  : sign === 1
                    ? `The leftover is always 1, whatever the power. ${e} is ${even ? "even" : "odd"}; it does not matter.`
                    : `The leftover flips: −1 for odd powers (that is ${m - 1}), 1 for even powers. ${e} is ${even ? "even" : "odd"}.`}
              </p>
            </div>
          </div>
          {at >= 3 ? (
            <QResult proof="answer">
              {pw(b, e)} mod {m} = <b>{ans}</b>
            </QResult>
          ) : (
            <QResult state="wait">{pw(b, e)} mod {m} = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Use the ±1 shortcut" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qrem"
        conceptId="q-rm-shortcut"
        revealed={steps.moved || b !== 7}
        items={[
          { kind: "choice", prompt: "7 = 6 + 1, so 7¹⁰⁰ mod 6 = ?", options: ["1", "7", "0"], answer: 0, explain: "7 ≡ 1 (mod 6), so 7¹⁰⁰ ≡ 1¹⁰⁰ = 1.", hint: "1 to any power is 1.", proof: '[data-proof="clock"]' },
          { kind: "choice", prompt: "5 ≡ −1 (mod 6). 5⁴⁰ mod 6 = ?", options: ["1", "5", "−1"], answer: 0, explain: "(−1)⁴⁰ = 1, since 40 is even.", hint: "Is 40 even or odd? Look at the even rows of the table.", proof: '[data-proof="parity"]' },
          { kind: "choice", prompt: "Is 2⁶⁰ − 1 divisible by 3?", options: ["Yes", "No"], answer: 0, explain: "2 ≡ −1 (mod 3), so 2⁶⁰ ≡ 1 and 2⁶⁰ − 1 ≡ 0.", hint: "Try the 2⁶⁰ mod 3 chip.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Power cycle vs remainder cycle */

export function TwoCyclesDemo() {
  const [[b, e, m], setTriple] = useState<[number, number, number]>([3, 45, 8]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const steps = useStepPlayer(4, "last", 1100);
  const at = steps.index;
  const sides = [10, m].map((d) => {
    const c = powerCycle(b, d);
    const idx = cycleIndex(c.values, c.start, e);
    return { d, ...c, idx, ans: modPow(b, e, d) };
  });
  const [A, B] = sides;
  const posText = (s: (typeof sides)[number]) =>
    s.start !== 0 ? `lands on ${pw(b, s.idx + 1)}` : s.length === 1 ? "always the same" : s.length === 2 ? `${e} is ${e % 2 ? "odd" : "even"}` : `${e} ÷ ${s.length} leaves remainder ${e % s.length}`;
  const captions = [
    `Step 1: list the remainders of ${b}¹, ${b}², … on division by 10 (the units digits) and by ${m}.`,
    `Step 2: the cycle mod 10 has length ${A.length}; the cycle mod ${m} has length ${B.length}${A.length !== B.length ? ". Different divisors, different lengths." : "."}`,
    `Step 3: find where ${e} falls: mod 10, ${posText(A)}; mod ${m}, ${posText(B)}.`,
    `Step 4: ${pw(b, e)} has units digit ${A.ans} and leaves remainder ${B.ans} when divided by ${m}.`,
  ];

  return (
    <>
      <DemoFrame
        title="Power cycle vs remainder cycle: 3⁴⁵"
        caption="Two clocks side by side for the same power: the units-digit cycle (mod 10, teal) and the remainder cycle mod 8 (blue). Same base, different divisor, so the cycles have different lengths."
        controls={
          <>
            <TryOwn
              label="Your power (base^power mod m)"
              value={`${b}^${e} mod ${m}`}
              onValue={(v) => { const x = MOD_RE.exec(v)!; setTriple([Number(x[1]), Number(x[2]), Number(x[3])]); replay.replay(); }}
              check={modProblem(12)}
              maxLength={20}
              examples={[{ value: "3^45 mod 8", label: "3⁴⁵ mod 8" }, { value: "3^100 mod 7", label: "3¹⁰⁰ mod 7" }, { value: "7^39 mod 8", label: "7³⁹ mod 8" }]}
            />
            <PredictHint spec={{ question: "The cycle of 3 mod 10 has length 4. How long is the cycle of 3 mod 8?", options: ["4", "2", "8"], answer: 1, explain: "3¹ = 3, 3² = 9 ≡ 1, 3³ ≡ 3, … so the length is 2." }} guess={guess} onGuess={setGuess} revealed={steps.moved || m !== 8} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={`Power cycle of ${b} (mod 10): ${A.values.join(", ")}, with length ${A.length}. ${posText(A)}, so the units digit of ${pw(b, e)} is ${A.ans}.\nRemainder cycle of ${b} (mod ${m}): ${B.values.map((v, i) => `${pw(b, i + 1)} ≡ ${v}`).join("; ")}, with length ${B.length}.\n${posText(B)}, so ${pw(b, e)} ≡ ${B.ans} (mod ${m}).`}
            highlights={at >= 3 ? [`units digit of ${pw(b, e)} is ${A.ans}`, `≡ ${B.ans} (mod ${m})`] : []}
          />
        }
      >
        <div className="qa" key={`${b}-${e}-${m}-${replay.key}`}>
          <QBar>
            <p>Same power, two divisors</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <QIdea idea={IDEA}>
            Here the same {pw(b, e)} is split two ways: into groups of 10 (what is left is the units digit) and into groups of {m}. Different group sizes give different cycles.
          </QIdea>
          <div className="qa-two">
            {sides.map((s, i) => (
              <div key={i} className={`qa-box ${i ? "is-alt" : "is-main"}`} data-proof={i ? "mod-m" : "mod-10"}>
                <p className="qa-box-label">
                  {i ? `Remainder cycle (mod ${m})` : "Power cycle (mod 10)"} · length {at >= 1 ? s.length : "?"}
                </p>
                <QClock
                  labels={s.values}
                  tone={i ? "alt" : "main"}
                  active={at >= 2 ? s.idx : null}
                  visited={s.values.map((_, j) => j)}
                  good={at >= 3 ? s.idx : null}
                  size={190}
                  label={`${b} mod ${s.d}: ${s.values.join(", ")}`}
                  centre={at >= 2 ? posText(s) : `${b}¹, ${b}², … mod ${s.d}`}
                />
                {at >= 3 ? (
                  <p className="qa-big">
                    {i ? <>{pw(b, e)} ≡ <b>{s.ans}</b> (mod {m})</> : <>units digit <b>{s.ans}</b></>}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
          <StepPlayer steps={steps} caption={captions[at]} label="Compare the two cycles" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qrem"
        conceptId="q-rm-vs"
        revealed={steps.moved || m !== 8}
        items={[
          { kind: "choice", prompt: "The units digit of a power is its remainder on division by…", options: ["10", "8", "4"], answer: 0, explain: "A power cycle repeats the remainder on division by 10.", hint: "Which divisor gives the last digit?", proof: '[data-proof="mod-10"]' },
          { kind: "choice", prompt: "Remainder cycle of 3 (mod 8): 3, 1. 45 is odd, so 3⁴⁵ ≡ …", options: ["3", "1", "5"], answer: 0, explain: "Odd powers land on the 1st place: 3.", hint: "Look at the blue clock.", proof: '[data-proof="mod-m"]' },
          { kind: "choice", context: "Powers of 3 divided by 10 leave 3, 9, 7, 1 (cycle of 4). The same powers of 3 divided by 8 leave 3, 1 (cycle of 2).", prompt: "Why do the two cycles have different lengths?", options: ["They use different divisors", "The exponents differ", "3 is prime"], answer: 0, explain: "The base 3 and its powers are the same; only the divisor changes (10 or 8), and a remainder cycle’s length depends on the divisor.", hint: "The base and power are the same on both clocks.", proof: '[data-proof="mod-m"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. LCM + r on number lines */

const LCMR_RE = /^\s*(\d{1,2}(?:\s*,\s*\d{1,2}){1,2})\s*r\s*(\d{1,2})\s*$/i;
function lcmrProblem(text: string) {
  const x = LCMR_RE.exec(text);
  if (!x) return "Write the divisors, then r and the remainder, like 12, 15, 20 r 4.";
  const ds = x[1].split(",").map((s) => Number(s.trim()));
  const r = Number(x[2]);
  if (ds.some((d) => d < 2)) return "Use divisors of 2 or more.";
  if (r >= Math.min(...ds)) return `The remainder must be smaller than every divisor (less than ${Math.min(...ds)}).`;
  if (lcmAll(ds) > 360) return "Their LCM is over 360, too long to draw. Try smaller divisors.";
  return null;
}

export function LcmPlusRDemo() {
  const [spec, setSpec] = useState("12, 15, 20 r 4");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const x = LCMR_RE.exec(spec)!;
  const ds = x[1].split(",").map((s) => Number(s.trim()));
  const r = Number(x[2]);
  const L = lcmAll(ds);
  const N = L + r;
  const max = N + Math.max(4, Math.round(L * 0.12));
  const n = ds.length;
  const steps = useStepPlayer(n + 3, "last", 1000);
  const at = steps.index;
  const tones = ["main", "alt", "alt2"] as const;
  const captions = [
    ...ds.map((d, i) => `Step ${i + 1}: mark the multiples of ${d}: ${d}, ${2 * d}, ${3 * d}, …`),
    `Step ${n + 1}: the first number marked on every line is ${L}. That is the LCM: ${ds.map((d) => factorStr(d)).join(", ")} → LCM = ${factorStr(L)} = ${L}.`,
    `Step ${n + 2}: add the remainder: ${L} + ${r} = ${N}.`,
    `Step ${n + 3}: check: ${ds.map((d) => `${N} = ${d} × ${Math.floor(N / d)} + ${N % d}`).join(", ")}.`,
  ];
  const lineMarks = (d: number, i: number): LineMark[] => {
    const marks: LineMark[] = [];
    const spacing = (d / max) * 300;
    for (let v = d; v <= max; v += d) {
      const common = v === L && at >= n;
      marks.push({ value: v, tone: common ? "look" : tones[i], label: common ? String(v) : spacing >= 36 ? String(v) : undefined });
    }
    if (at >= n + 1) marks.push({ value: N, tone: "ok", label: `${N}`, above: true });
    return marks;
  };

  return (
    <>
      <DemoFrame
        title="LCM + r: the smallest number leaving remainder 4"
        caption="Three number lines mark the multiples of 12, 15 and 20. The first multiple common to all three (60) lights up, then + 4 gives 64, which leaves remainder 4 in every case."
        controls={
          <>
            <TryOwn label="Divisors and remainder" value={spec} onValue={(v) => { setSpec(v); replay.replay(); }} check={lcmrProblem} maxLength={24} examples={[{ value: "12, 15, 20 r 4" }, { value: "15, 20, 24 r 1" }, { value: "18, 24 r 5" }]} />
            <PredictHint spec={{ question: "LCM(12, 15, 20) = 60. The smallest number leaving remainder 4 with each is…", options: ["64", "60", "56"], answer: 0, explain: "Number − 4 must be a common multiple, so the smallest is 60 + 4." }} guess={guess} onGuess={setGuess} revealed={steps.moved || spec !== "12, 15, 20 r 4"} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${ds.map((d) => `${d} = ${factorStr(d)}`).join(", ")}.\nLCM = ${factorStr(L)} = ${L}.\nRequired number = ${L} + ${r} = ${N}.\nCheck: ${ds.map((d) => `${N} = ${d} × ${Math.floor(N / d)} + ${N % d}`).join(", ")}.`} highlights={at >= n + 1 ? [`= ${N}.`] : []} />}
      >
        <div className="qa" key={`${spec}-${replay.key}`}>
          <QBar>
            <p>Multiples on {n === 2 ? "two" : "three"} lines</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <QIdea idea={IDEA}>
            Here the number leaves {r} over with each of {ds.join(", ")}, so the number − {r} is whole groups of every one of them: a common multiple. The smallest is the LCM{at >= n ? `, ${L}` : ""}.
          </QIdea>
          {ds.map((d, i) =>
            at >= i ? (
              <div key={i} className={`qa-box is-${tones[i]}`} data-proof={`line-${i}`}>
                <p className="qa-box-label">Multiples of {d}</p>
                <QLine min={0} max={max} marks={lineMarks(d, i)} label={`Multiples of ${d} up to ${max}`} />
              </div>
            ) : null,
          )}
          {at >= n + 2 ? (
            <div className="qa-table-wrap" data-proof="check">
              <table className="qa-table">
                <tbody>
                  {ds.map((d) => (
                    <tr key={d}>
                      <td>
                        {N} = {d} × {Math.floor(N / d)} + {N % d}
                      </td>
                      <td className="is-ok">remainder {N % d} ✓</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {at >= n + 1 ? (
            <QResult proof="answer">
              LCM {L} + {r} = <b>{N}</b>
            </QResult>
          ) : (
            <QResult state="wait">smallest number = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Find LCM + r step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qrem"
        conceptId="q-rm-lcm"
        revealed={steps.moved || spec !== "12, 15, 20 r 4"}
        items={[
          { kind: "choice", prompt: "LCM(12, 15, 20) = ?", options: ["60", "120", "3600"], answer: 0, explain: "LCM = 2² × 3 × 5 = 60.", hint: "Which number is marked on all three lines first?", proof: '[data-proof="line-2"]' },
          { kind: "choice", prompt: "If a number leaves remainder 4 with 12, 15 and 20, then (number − 4) is…", options: ["a common multiple of 12, 15 and 20", "a factor of 60", "prime"], answer: 0, explain: "So the smallest such number is LCM + r.", hint: "Take away the 4 left over each time.", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "64 ÷ 15 = ?", options: ["4 remainder 4", "4 remainder 2", "5 remainder 4"], answer: 0, explain: "64 = 15 × 4 + 4.", hint: "15 × 4 = 60.", proof: '[data-proof="check"]' },
        ]}
      />
    </>
  );
}
