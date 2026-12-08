import "../styles/q-qfactors.css";
import { useState, type ReactNode } from "react";
import { DemoFrame, Segmented, Slider } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel, type Challenge, type PredictSpec } from "./genaiPractice";
import { factorPairs } from "./qclassDemos";
import { QBar, QChips, QIdea, QResult, divisors, factorStr, factorise, fmt, powersStr, pw, toInt, wholeCheck } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

/* ----------------------------------------------------------------- the one idea behind every Factors question */

/**
 * Every concept here reads the same "menu": a factor of N picks one power of each of N's primes, from 0 up to the
 * power in N. Counting, odd/even, sum, product and square factors all just count, filter or add those picks.
 */
function SameIdea({ children }: { children: ReactNode }) {
  return <QIdea idea="every factor of N picks one power of each prime of N, from 0 up to the power in N">{children}</QIdea>;
}

/**
 * One row per prime: the powers p⁰ … pᵉ a factor may pick. `allowed` greys out the powers this question does not
 * allow (odd factors: 2⁰ only; square factors: even powers only). The amber chip counts the allowed choices.
 */
function PowerMenu({ fs, allowed = () => true, proof, label = "choices" }: { fs: [number, number][]; allowed?: (p: number, k: number) => boolean; proof?: string; label?: string }) {
  return (
    <div className="qf-exps" data-proof={proof} aria-label="Choices for the power of each prime">
      {fs.map(([p, e]) => {
        const ok = Array.from({ length: e + 1 }, (_, k) => k).filter((k) => allowed(p, k));
        return (
          <div key={p} className="qf-exp-row">
            <span className="qf-grow-label">power of {p}</span>
            <QChips label={`Powers of ${p}`} items={Array.from({ length: e + 1 }, (_, k) => ({ text: k === 0 ? <>{pw(p, 0)}<small>= 1</small></> : pw(p, k), tone: allowed(p, k) ? "ok" : "faint", key: k }))} />
            <span className="qa-chip is-look">
              {ok.length} {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- 1. Factor tree */

function splits(n: number) {
  const rows: { n: number; p: number; q: number }[] = [];
  let x = n;
  while (x > 1) {
    const p = factorise(x)[0][0];
    if (p === x) break;
    rows.push({ n: x, p, q: x / p });
    x /= p;
  }
  return rows;
}

export function FactorTreeDemo() {
  const [n, setN] = useState(1260);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const rows = splits(n);
  const steps = useStepPlayer(rows.length + 1, "last", 800);
  const at = steps.index;
  const shown = rows.slice(0, Math.min(at, rows.length));
  const done = at >= rows.length;
  const fs = factorise(n);
  const prime = rows.length === 0;
  const chain = rows.map((r, i) => [...rows.slice(0, i + 1).map((x) => x.p), r.q].join(" × "));
  const captions = [
    `Step 1: start with ${fmt(n)}${prime ? ", which is already prime" : ""}.`,
    ...rows.slice(1).map((r, i) => `Step ${i + 2}: ${fmt(rows[i].n)} = ${rows[i].p} × ${fmt(rows[i].q)}. ${fmt(r.n)} is not prime yet, so keep going.`),
    rows.length ? `Step ${rows.length + 1}: ${fmt(rows[rows.length - 1].n)} = ${rows[rows.length - 1].p} × ${rows[rows.length - 1].q}; both are prime. Group equal primes: ${fmt(n)} = ${factorStr(n)}.` : "",
  ].filter(Boolean);

  return (
    <>
      <DemoFrame
        title="Factor tree: 1260"
        caption="The tree grows one branch per step, splitting off the smallest prime (green) each time, until only primes are left. Then the primes collapse into the 2² × 3² × 5 × 7 form."
        controls={
          <>
            <TryOwn label="Your number" value={String(n)} onValue={(v) => { setN(toInt(v)); replay.replay(); }} check={wholeCheck(2, 1000000)} maxLength={9} inputMode="numeric" examples={[{ value: "1260" }, { value: "630" }, { value: "360" }]} />
            <PredictHint spec={{ question: "630 = 2 × 3² × 5 × 7. How many distinct prime factors?", options: ["4", "5", "3"], answer: 0, explain: "2, 3, 5 and 7 (3 appears twice but counts once)." }} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== 1260} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${fmt(n)}${chain.map((c) => ` = ${c}`).join("")}\nSo ${fmt(n)} = ${factorStr(n)}.\nDistinct primes: ${fs.map(([p]) => p).join(", ")} → ${fs.length}`} highlights={done ? [`= ${factorStr(n)}.`] : []} />}
      >
        <div className="qa" key={`${n}-${replay.key}`}>
          <QBar>
            <p>Split off the smallest prime each time</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            Here we find the primes and their powers{done && !prime ? ` (${fmt(n)} = ${factorStr(n)})` : ""}. Every other question in this topic starts from this list.
          </SameIdea>
          <div className="qf-tree" data-proof="tree">
            <span className="qf-node is-root">{fmt(n)}</span>
            {shown.map((r, i) => (
              <div key={i} className="qf-branch" style={{ marginLeft: `${Math.min(i, 8) * 18}px` }}>
                <span className="qf-twig" aria-hidden="true" />
                <span className="qf-node is-prime">{r.p}</span>
                <span className="qf-x">×</span>
                <span className={factorise(r.q).length === 1 && factorise(r.q)[0][1] === 1 ? "qf-node is-prime" : "qf-node"}>{fmt(r.q)}</span>
              </div>
            ))}
          </div>
          {done ? (
            <QResult proof="answer">
              {fmt(n)} = <b>{factorStr(n)}</b> · {fs.length} distinct prime{fs.length > 1 ? "s" : ""}
            </QResult>
          ) : (
            <QResult state="wait">{fmt(n)} = …</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[Math.min(at, captions.length - 1)]} label="Grow the factor tree" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qfactors"
        conceptId="q-fc-prime"
        revealed={steps.moved || n !== 1260}
        items={[
          { kind: "choice", prompt: "1260 = ?", options: ["2² × 3² × 5 × 7", "2 × 3² × 5 × 7", "2² × 3 × 5 × 7"], answer: 0, explain: "1260 = 2 × 630 = 2 × 2 × 315 = 2² × 3² × 35 = 2² × 3² × 5 × 7.", hint: "Count the green 2s and 3s in the tree.", proof: '[data-proof="tree"]' },
          { kind: "choice", prompt: "How many distinct prime factors does 630 have?", options: ["4", "5", "6"], answer: 0, explain: "630 = 2 × 3² × 5 × 7: the primes 2, 3, 5 and 7.", hint: "Try the 630 chip and count different primes, not repeats.", proof: '[data-proof="answer"]' },
          { kind: "choice", context: "A factor tree splits a number into two factors (1260 → 2 × 630), then keeps splitting each branch the same way (630 → 2 × 315, …).", prompt: "When does the tree stop growing?", options: ["When every branch ends in a prime", "After 4 splits", "When it reaches 1"], answer: 0, explain: "A prime has no factors except 1 and itself, so it cannot be split into two smaller factors. The tree stops when every branch ends in a prime.", hint: "Look at the last row: what kind of numbers are both nodes?", proof: '[data-proof="tree"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. 2 is the only even prime (reuses the factor-rectangle view) */

function DotRect({ rows, cols, delay }: { rows: number; cols: number; delay: number }) {
  return (
    <figure className="qc-rect">
      <div className="qc-rect-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, width: `min(100%, ${cols * 16}px)` }} aria-hidden="true">
        {Array.from({ length: rows * cols }, (_, i) => (
          <i key={i} style={{ animationDelay: `${delay + Math.min(i, 30) * 12}ms` }} />
        ))}
      </div>
      <figcaption>
        {rows} × {cols}
      </figcaption>
    </figure>
  );
}

export function EvenPrimeDemo() {
  const [n, setN] = useState(2);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const fs = factorise(n);
  const facs = divisors(n);
  const pairs = factorPairs(n);
  const even = n % 2 === 0;
  const steps = useStepPlayer(3, "last", 1000);
  const at = steps.index;
  const choices = fs.map(([, e]) => e + 1);
  const verdict = facs.length === 2 ? "Prime" : "Composite";
  const lines = [
    `${n} = ${factorStr(n)}.${even ? " It is even, so 2 is one of its primes." : " It is odd, so 2 is not one of its primes."}`,
    `Choices: ${fs.map(([p, e]) => `power of ${p} from 0 to ${e} (${e + 1})`).join(", ")} → ${choices.join(" × ")} = ${facs.length} factors: ${facs.join(", ")}.`,
    n === 2
      ? "2 = 2¹: the only picks are 2⁰ = 1 and 2¹ = 2. Exactly two factors, so 2 is prime."
      : even
        ? `Picking 2⁰ gives 1, picking 2¹ gives 2, and ${n} itself is a third pick. At least three factors, so ${n} is composite.`
        : `${n} is odd. ${facs.length === 2 ? `Only 1 and ${n}: prime.` : `${facs.length} factors: composite.`} Only an even number has 2 on its menu.`,
  ];

  return (
    <>
      <DemoFrame
        title="Why 2 is the only even prime"
        caption="An even number has 2 among its primes. For 2 itself the menu is just 2⁰ or 2¹, so its only factors are 1 and 2. Any bigger even number has 1 (2⁰), 2 (2¹) and itself, at least three factors, so it is composite. The dot rectangles show the same factor pairs."
        controls={
          <>
            <TryOwn label="Your number (2 to 100)" value={String(n)} onValue={(v) => { setN(toInt(v)); replay.replay(); }} check={wholeCheck(2, 100)} maxLength={3} inputMode="numeric" examples={[{ value: "2" }, { value: "4" }, { value: "6" }]} />
            <PredictHint spec={{ question: "How many factors does any even number greater than 2 have, at least?", options: ["3", "2", "4"], answer: 0, explain: "1, 2 and itself." }} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== 2} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n")} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${n}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{n} = {factorStr(n)}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            {n === 2
              ? "Here the menu is tiny: 2 = 2¹, so a factor can only pick 2⁰ or 2¹."
              : even
                ? `Here ${n} is even, so 2 is on its menu: 2⁰ gives 1, 2¹ gives 2, and ${n} itself is one more pick.`
                : `Here ${n} is odd, so 2 is not on its menu at all.`}
          </SameIdea>
          <PowerMenu fs={fs} proof="menu" />
          <div className="qc-rects" data-proof="rects">
            {pairs.slice(0, at >= 1 ? pairs.length : 1).map(([a, b], i) => (
              <DotRect key={i} rows={a} cols={b} delay={i * 120} />
            ))}
          </div>
          {at >= 1 ? <QChips label={`Factors of ${n}`} items={facs.map((f) => ({ text: f, tone: f === 1 || f === n ? "main" : f === 2 ? "look" : "alt", key: f }))} /> : null}
          {at >= 2 ? (
            <QResult state={facs.length === 2 ? "ok" : "bad"} proof="verdict">
              {n} → <b>{verdict}</b> ({facs.length} factors{even && n > 2 ? ": 1, 2 and " + n + " at least" : ""})
            </QResult>
          ) : (
            <QResult state="wait">prime or composite?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Read the menu" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qfactors"
        conceptId="q-fc-two"
        revealed={steps.moved || n !== 2}
        items={[
          { kind: "choice", prompt: "Why is 4 not prime?", options: ["It has at least three factors: 1, 2 and 4", "It is even, and even numbers are never prime"], answer: 0, explain: "Any even number greater than 2 has at least three factors (1, 2 and itself), which makes it composite.", hint: "Try the 4 chip: how many rectangles?", proof: '[data-proof="rects"]' },
          { kind: "choice", prompt: "Why is 2 prime?", options: ["It has exactly two factors, 1 and 2", "It is the smallest number"], answer: 0, explain: "2 = 2¹: the only picks are 2⁰ = 1 and 2¹ = 2.", hint: "Go back to 2 and read the menu.", proof: '[data-proof="verdict"]' },
          { kind: "choice", prompt: "Every even number is divisible by…", options: ["2", "4", "itself only"], answer: 0, explain: "So every even number above 2 has 2 as an extra factor.", hint: "Which prime is on the menu of every even number?", proof: '[data-proof="menu"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Factor counter (concepts: number of factors, odd and even factors) */

type Mode = "all" | "odd" | "even";

function countProblem(text: string) {
  const base = wholeCheck(2, 10000000)(text);
  if (base) return base;
  const fs = factorise(toInt(text));
  if (fs.length > 3) return "Use a number with at most 3 different primes, like 1200.";
  if (fs.some(([, e]) => e > 6)) return "Keep each power at 6 or less, like 360.";
  return null;
}

function CounterView({ conceptId, start, startMode, title, caption, predict, challenges }: { conceptId: string; start: number; startMode: Mode; title: string; caption: string; predict: PredictSpec; challenges: Challenge[] }) {
  const [fs, setFs] = useState<[number, number][]>(factorise(start));
  const [mode, setMode] = useState<Mode>(startMode);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const N = fs.reduce((x, [p, e]) => x * p ** e, 1);
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const has2 = fs.length > 0 && fs[0][0] === 2 && fs[0][1] > 0;
  const [first, ...rest] = fs;
  const restFactors = rest.reduce<number[]>((acc, [p, e]) => acc.flatMap((x) => Array.from({ length: e + 1 }, (_, k) => x * p ** k)), [1]).sort((a, b) => a - b);
  const total = fs.reduce((t, [, e]) => t * (e + 1), 1);
  const restCount = rest.reduce((t, [, e]) => t * (e + 1), 1);
  const odd = has2 ? restCount : total;
  const even = total - odd;
  const bracket = fs.map(([, e]) => `(${e} + 1)`).join("");
  const times = fs.map(([, e]) => e + 1).join(" × ");
  const lines = [
    `${fmt(N)} = ${powersStr(fs)}.`,
    `Total factors = ${bracket} = ${times} = ${total}.`,
    has2 ? `Odd factors: take the power of 2 as 0 only: 1 × ${rest.map(([, e]) => `(${e} + 1)`).join("") || "1"} = ${odd}.` : `There is no factor 2, so all ${total} factors are odd.`,
    has2 ? `Even factors: the power of 2 is 1 to ${first[1]} (${first[1]} choice${first[1] > 1 ? "s" : ""}): ${[first[1], ...rest.map(([, e]) => e + 1)].join(" × ")} = ${even}. Check: ${even} + ${odd} = ${total}.` : "Even factors: 0.",
  ];

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            {fs.map(([p, e], i) => (
              <Slider key={p} label={`Power of ${p}`} value={e} min={p === 2 ? 0 : 1} max={p === 2 ? 5 : 4} onChange={(v) => setFs(fs.map((x, j) => (j === i ? [p, v] : x)))} />
            ))}
            <TryOwn label="Or load a number" value={String(N)} onValue={(v) => { setFs(factorise(toInt(v))); replay.replay(); }} check={countProblem} maxLength={9} inputMode="numeric" examples={[{ value: "360" }, { value: "1200" }, { value: "72" }]} />
            <Segmented label="Highlight" value={mode} options={[{ value: "all", label: "All" }, { value: "odd", label: "Odd" }, { value: "even", label: "Even" }]} onChange={setMode} />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={steps.moved || N !== start} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n")} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${N}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">
              {fmt(N)} = {powersStr(fs.filter(([, e]) => e > 0))}
            </p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            {mode === "all"
              ? `Here we count the picks: ${fs.map(([p, e]) => `${e + 1} for ${p}`).join(", ")}, so ${times} = ${total} factors.`
              : mode === "odd"
                ? has2
                  ? `Here an odd factor must pick 2⁰ only (1 choice), so odd factors = ${[1, ...rest.map(([, e]) => e + 1)].join(" × ")} = ${odd}.`
                  : `Here there is no 2 on the menu, so all ${total} factors are odd.`
                : has2
                  ? `Here an even factor must pick 2¹ to ${pw(2, first[1])} (${first[1]} choice${first[1] > 1 ? "s" : ""}), so even factors = ${[first[1], ...rest.map(([, e]) => e + 1)].join(" × ")} = ${even}.`
                  : "Here there is no 2 on the menu, so there are no even factors."}
          </SameIdea>
          <PowerMenu fs={fs} allowed={(p, k) => (mode === "all" ? true : !has2 ? mode === "odd" : p !== 2 || (mode === "odd" ? k === 0 : k > 0))} proof="menu" />
          <p className="qa-big" data-proof="formula">
            {bracket} = {times} = <b>{total}</b>
          </p>
          {first ? (
            <div className="qa-table-wrap" data-proof="grid">
              <table className="qa-table qf-table" aria-label={`Every factor of ${N}: ${first[1] + 1} rows times ${restFactors.length} columns`}>
                <thead>
                  <tr>
                    <th scope="col">× </th>
                    {restFactors.map((r) => (
                      <th key={r} scope="col">
                        {r === 1 ? "1" : factorStr(r)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: first[1] + 1 }, (_, k) => {
                    const isOdd = has2 ? k === 0 : true;
                    const on = mode === "all" || (mode === "odd") === isOdd;
                    return (
                      <tr key={k} className={on ? (mode === "all" ? undefined : "is-on") : "is-faint"} data-proof={k === 0 ? "odd-row" : undefined}>
                        <th scope="row">
                          {pw(first[0], k)}
                          {has2 ? <small>{k === 0 ? " odd" : " even"}</small> : null}
                        </th>
                        {restFactors.map((r) => (
                          <td key={r} className={on && mode !== "all" ? (isOdd ? "is-ok" : "is-main") : undefined}>
                            {fmt(r * first[0] ** k)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="qa-note qf-table-note">
                {first[1] + 1} rows (powers of {first[0]}) × {restFactors.length} columns (picks for the other primes) = {total} factors. Every factor appears once.
              </p>
            </div>
          ) : null}
          <div className="qa-row">
            <span className={`qa-chip${mode === "odd" ? " is-ok" : ""}`}>odd {odd}</span>
            <span className={`qa-chip${mode === "even" ? " is-main" : ""}`}>even {even}</span>
            <span className="qa-chip is-look">total {total}</span>
          </div>
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Count the factors" />
        </div>
      </DemoFrame>
      <PracticeDock topicId="qfactors" conceptId={conceptId} revealed={steps.moved || N !== start} items={challenges} />
    </>
  );
}

export function FactorCountDemo() {
  return (
    <CounterView
      conceptId="q-fc-count"
      start={360}
      startMode="all"
      title="Factor counter: 360 = 2³ × 3² × 5"
      caption="A factor of 360 = 2³ × 3² × 5 picks a power of 2 (4 choices: 2⁰ to 2³), of 3 (3 choices) and of 5 (2 choices). The table lays out every pick: 4 rows for the power of 2 times 6 columns for the rest, so 4 × 3 × 2 = 24 factors. Move the sliders and the table grows with the formula."
      predict={{ question: "360 = 2³ × 3² × 5. How many factors?", options: ["24", "6", "12"], answer: 0, explain: "(3 + 1)(2 + 1)(1 + 1) = 4 × 3 × 2 = 24." }}
      challenges={[
        { kind: "choice", prompt: "Number of factors of 360?", options: ["24", "18", "6"], answer: 0, explain: "(3 + 1)(2 + 1)(1 + 1) = 4 × 3 × 2 = 24.", hint: "Add 1 to each power, then multiply.", proof: '[data-proof="formula"]' },
        { kind: "choice", context: "360 = 2³ × 3² × 5. Its number of factors is (3 + 1)(2 + 1)(1 + 1) = 24: add 1 to each power, then multiply.", prompt: "Why do we add 1 to each power?", options: ["The power can also be 0", "To include the number itself"], answer: 0, explain: "A factor of 360 can use 2 zero, 1, 2 or 3 times (2⁰ = 1 counts): 4 choices for the power 3.", hint: "Look at the row labels: they start at 2⁰.", proof: '[data-proof="grid"]' },
        { kind: "choice", prompt: "1200 = 2⁴ × 3 × 5². Total factors?", options: ["30", "24", "40"], answer: 0, explain: "(4 + 1)(1 + 1)(2 + 1) = 30.", hint: "Try the 1200 chip.", proof: '[data-proof="formula"]' },
      ]}
    />
  );
}

export function OddEvenDemo() {
  return (
    <CounterView
      conceptId="q-fc-oddeven"
      start={1200}
      startMode="odd"
      title="Odd and even factors of 1200"
      caption="1200 = 2⁴ × 3 × 5². Same menu, one rule changed: an odd factor may only pick 2⁰, so it is the single 2⁰ row (1 × 2 × 3 = 6). An even factor picks 2¹ to 2⁴, the other 4 rows (4 × 2 × 3 = 24). Switch the highlight between Odd and Even."
      predict={{ question: "1200 = 2⁴ × 3 × 5². How many odd factors?", options: ["6", "24", "30"], answer: 0, explain: "Power of 2 = 0 only: 1 × (1 + 1)(2 + 1) = 6." }}
      challenges={[
        { kind: "choice", context: "1200 = 2⁴ × 3 × 5². A factor of 1200 picks a power of 2 (0 to 4), of 3 (0 or 1) and of 5 (0 to 2).", prompt: "Why can an odd factor not contain 2?", options: ["Any number containing 2 is even", "2 is not a factor of 1200"], answer: 0, explain: "Even factors must contain at least one 2, and odd factors contain no 2.", hint: "Which row holds the odd factors?", proof: '[data-proof="odd-row"]' },
        { kind: "choice", context: "1200 = 2⁴ × 3 × 5². A factor of 1200 picks a power of 2 (0 to 4), of 3 (0 or 1) and of 5 (0 to 2).", prompt: "Even factors of 1200?", options: ["24", "6", "30"], answer: 0, explain: "The power of 2 is 1 to 4 (4 choices): 4 × 2 × 3 = 24.", hint: "Count the rows that are not 2⁰.", proof: '[data-proof="grid"]' },
        { kind: "choice", context: "1200 = 2⁴ × 3 × 5². A factor of 1200 picks a power of 2 (0 to 4), of 3 (0 or 1) and of 5 (0 to 2).", prompt: "Check: (number of odd factors of 1200) + (number of even factors) = ?", options: ["30", "24", "36"], answer: 0, explain: "6 odd factors (power of 2 is 0) + 24 even factors = 30, the total (4 + 1)(1 + 1)(2 + 1).", hint: "Add the two counts below the grid.", proof: '[data-proof="formula"]' },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Factor pairs → product N^(d/2) */

export function FactorPairsDemo() {
  const [n, setN] = useState(72);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const pairs = factorPairs(n);
  const d = divisors(n).length;
  const steps = useStepPlayer(pairs.length + 1, "last", 700);
  const at = steps.index;
  const done = at >= pairs.length;
  const square = d % 2 === 1;
  const product = divisors(n).reduce((x, f) => x * BigInt(f), 1n);
  const formula = square ? `${n}^(${d}/2)` : `${n}^(${d}/2) = ${pw(n, d / 2)}`;
  const captions = [
    ...pairs.map(([a, b], i) => (a === b ? `Step ${i + 1}: ${a} × ${b} = ${n}: ${a} pairs with itself (${n} is a perfect square).` : `Step ${i + 1}: ${a} × ${b} = ${n}. Every pair multiplies to ${n}.`)),
    `Step ${pairs.length + 1}: ${d} factors make ${square ? `${(d - 1) / 2} pairs and one middle factor` : `${d / 2} pairs`}, so the product is ${formula} = ${fmt(product)}.`,
  ];

  return (
    <>
      <DemoFrame
        title="Factor pairs: why the product is 72⁶"
        caption="The factors of 72 pair up as (f, 72/f): 1 × 72, 2 × 36, … Each pair multiplies to 72, and 12 factors make 6 pairs, so the product of all factors is 72⁶."
        controls={
          <>
            <TryOwn label="Your number" value={String(n)} onValue={(v) => { setN(toInt(v)); replay.replay(); }} check={wholeCheck(2, 5000)} maxLength={4} inputMode="numeric" examples={[{ value: "72" }, { value: "60" }, { value: "360" }]} />
            <PredictHint spec={{ question: "72 has 12 factors. How many pairs (f, 72/f)?", options: ["6", "12", "3"], answer: 0, explain: "12 ÷ 2 = 6 pairs, each multiplying to 72." }} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== 72} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Prime factorisation: ${n} = ${factorStr(n)}.\nNumber of factors: d = ${factorise(n).map(([, e]) => `(${e} + 1)`).join("")} = ${d}.\nProduct = ${formula}.\n${square ? `${n}^(${d}/2)` : pw(n, d / 2)} = ${fmt(product)} (multiplied out with BigInt).`} highlights={done ? [fmt(product)] : []} />}
      >
        <div className="qa" key={`${n}-${replay.key}`}>
          <QBar>
            <p>{d} factors of {n}, paired from the outside in</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            Here each pick f has a partner {n}/f that picks the rest of every power ({n} = {factorStr(n)}), so each pair multiplies back to {n}.
          </SameIdea>
          <div className="qf-pairs" data-proof="pairs">
            {pairs.slice(0, Math.min(at + 1, pairs.length)).map(([a, b], i) => (
              <p key={i} className={`qf-pair${i === at ? " is-now" : ""}`}>
                <span className="qa-chip is-main">{a}</span>×<span className="qa-chip is-alt">{b}</span>= <b>{n}</b>
                {i === at && a !== b ? (
                  <small className="qa-note">
                    {a === 1 ? "1 picks every power 0" : factorStr(a)} · {factorStr(b)}: powers add up to {factorStr(n)}
                  </small>
                ) : null}
              </p>
            ))}
          </div>
          {done ? (
            <QResult proof="answer">
              {pairs.length} × “{n}” → <b>{square ? `${n}^(${d}/2)` : pw(n, d / 2)}</b> = {fmt(product)}
            </QResult>
          ) : (
            <QResult state="wait">product = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Pair the factors" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qfactors"
        conceptId="q-fc-product"
        revealed={steps.moved || n !== 72}
        items={[
          { kind: "choice", prompt: "Each pair (f, 72/f) multiplies to…", options: ["72", "f²", "144"], answer: 0, explain: "f × 72/f = 72.", hint: "Read the end of any pair row.", proof: '[data-proof="pairs"]' },
          { kind: "choice", prompt: "Product of all factors of 72?", options: ["72⁶", "72¹²", "72²"], answer: 0, explain: "d = 12, so 72^(12/2) = 72⁶.", hint: "How many pairs are there?", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "72⁶ = ?", options: ["139,314,069,504", "373,248", "5184"], answer: 0, explain: "72³ = 373,248 and 373,248² = 139,314,069,504.", hint: "373,248 is only 72³.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Sum of factors */

export function FactorSumDemo() {
  const [n, setN] = useState(60);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const fs = factorise(n);
  const brackets = fs.map(([p, e]) => Array.from({ length: e + 1 }, (_, k) => p ** k));
  const sums = brackets.map((b) => b.reduce((x, y) => x + y, 0));
  const total = sums.reduce((x, y) => x * y, 1);
  const facs = divisors(n);
  const listSum = facs.reduce((x, y) => x + y, 0);
  const steps = useStepPlayer(5, "last", 1000);
  const at = steps.index;
  const brText = brackets.map((b) => `(${b.join(" + ")})`).join("");
  // Two sample terms of the expanded product: the top of alternate brackets, 1 from the others.
  const picks = [brackets.map((b, i) => (i % 2 === 0 ? b[b.length - 1] : b[0])), brackets.map((b, i) => (i % 2 === 1 ? b[b.length - 1] : b[1] ?? b[0]))];
  const lines = [
    `${n} = ${factorStr(n)}.`,
    `Sum = ${brText}.`,
    `= ${sums.join(" × ")} = ${total}.`,
    `Factors of ${n}: ${facs.join(", ")} (${facs.length} factors).`,
    `Add them: ${facs.join(" + ")} = ${listSum}.`,
  ];
  let run = 0;

  return (
    <>
      <DemoFrame
        title="Sum of factors: 60"
        caption="One bracket per prime, each adding its powers: (1 + 2 + 4)(1 + 3)(1 + 5) = 7 × 4 × 6 = 168. Then the list of factors is added up to check."
        controls={
          <>
            <TryOwn label="Your number" value={String(n)} onValue={(v) => { setN(toInt(v)); replay.replay(); }} check={wholeCheck(2, 5000)} maxLength={4} inputMode="numeric" examples={[{ value: "60" }, { value: "72" }, { value: "360" }]} />
            <PredictHint spec={{ question: "(1 + 2 + 4)(1 + 3)(1 + 5) = ?", options: ["168", "13", "60"], answer: 0, explain: "7 × 4 × 6 = 168." }} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== 60} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: the sum of all factors of ${n} is ${total}.`} highlights={at >= 4 ? [`Final answer: the sum of all factors of ${n} is ${total}.`] : []} />}
      >
        <div className="qa" key={`${n}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{n} = {factorStr(n)}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here we add the picks: one bracket per prime holds its choices, and multiplying the brackets out makes every factor exactly once.</SameIdea>
          {at >= 1 ? (
            <div className="qf-brackets" data-proof="brackets">
              {brackets.map((b, i) => (
                <div key={i} className="qa-box is-main qf-bracket">
                  <p className="qa-box-label">powers of {fs[i][0]}</p>
                  <p className="qa-mono">({b.join(" + ")})</p>
                  {at >= 2 ? <p className="qf-bsum">{sums[i]}</p> : null}
                </div>
              ))}
            </div>
          ) : null}
          {at >= 2 ? (
            <>
              <p className="qa-note qd-line" data-proof="expand">
                Why multiply? Opening the brackets takes one term from each: {picks.map((pk) => `${pk.join(" × ")} = ${pk.reduce((x, y) => x * y, 1)}`).join(", ")}, … Each choice of terms is one factor, so the {facs.length} terms add up to the sum of all {facs.length} factors.
              </p>
              <p className="qa-big">{sums.join(" × ")} = <b>{total}</b></p>
            </>
          ) : null}
          {at >= 3 ? (
            <div className="qa-box" data-proof="list">
              <p className="qa-box-label">Check: add the {facs.length} factors (running total)</p>
              <QChips
                label={`Factors of ${n}`}
                items={facs.map((f) => {
                  run += f;
                  return { text: <>{f}{at >= 4 ? <small>→{run}</small> : null}</>, tone: at >= 4 && f === facs[facs.length - 1] ? "ok" : "main", key: f };
                })}
              />
            </div>
          ) : null}
          {at >= 4 ? (
            <QResult proof="answer">
              formula {total} = list {listSum} → sum of factors <b>{total}</b>
            </QResult>
          ) : (
            <QResult state="wait">sum = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Sum the factors" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qfactors"
        conceptId="q-fc-sum"
        revealed={steps.moved || n !== 60}
        items={[
          { kind: "choice", prompt: "For 60 = 2² × 3 × 5, the bracket for 2 is…", options: ["(1 + 2 + 4)", "(2 + 4)", "(1 + 2)"], answer: 0, explain: "It starts at 2⁰ = 1 and goes up to 2² = 4.", hint: "Include the power 0.", proof: '[data-proof="brackets"]' },
          { kind: "choice", prompt: "7 × 4 × 6 = ?", options: ["168", "128", "84"], answer: 0, explain: "28 × 6 = 168.", hint: "7 × 4 = 28 first.", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "How many factors does 60 have?", options: ["12", "10", "6"], answer: 0, explain: "1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60.", hint: "Count the chips in the check list.", proof: '[data-proof="list"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Perfect-square factors */

export function SquareFactorsDemo() {
  const [n, setN] = useState(3600);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const fs = factorise(n);
  const evens = fs.map(([, e]) => Array.from({ length: Math.floor(e / 2) + 1 }, (_, k) => 2 * k));
  const count = evens.reduce((t, x) => t * x.length, 1);
  const squares = fs.reduce<number[]>((acc, [p], i) => acc.flatMap((x) => evens[i].map((k) => x * p ** k)), [1]).sort((a, b) => a - b);
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const lines = [
    `${fmt(n)} = ${factorStr(n)}.`,
    fs.map(([p], i) => `Even powers of ${p} allowed: ${evens[i].join(", ")} → ${evens[i].length} choice${evens[i].length > 1 ? "s" : ""}.`).join("\n"),
    `Number of square factors = ${evens.map((x) => x.length).join(" × ")} = ${count}.`,
    `The square factors: ${squares.map((s) => fmt(s)).join(", ")}.`,
  ];

  return (
    <>
      <DemoFrame
        title="Perfect-square factors of 3600"
        caption="Same menu as for counting factors, with one rule: a perfect square needs every prime to an even power. For 3600 = 2⁴ × 3² × 5², the power of 2 may be 0, 2 or 4 (3 choices), of 3 and 5 only 0 or 2 (2 choices each), giving 3 × 2 × 2 = 12 square factors."
        controls={
          <>
            <TryOwn label="Your number" value={String(n)} onValue={(v) => { setN(toInt(v)); replay.replay(); }} check={wholeCheck(2, 1000000)} maxLength={9} inputMode="numeric" examples={[{ value: "3600" }, { value: "1200" }, { value: "360" }]} />
            <PredictHint spec={{ context: "3600 = 2⁴ × 3² × 5². We count the factors of 3600 that are perfect squares (like 4, 9 or 36).", question: "For 2⁴, which powers of 2 can a square factor use?", options: ["0, 2 and 4", "1, 2, 3, 4", "only 4"], answer: 0, explain: "Only even exponents give a perfect square." }} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== 3600} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nFinal answer: ${count} factors of ${fmt(n)} are perfect squares.`} highlights={at >= 2 ? [`= ${count}.`] : []} />}
      >
        <div className="qa" key={`${n}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{fmt(n)} = {factorStr(n)}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here only even powers may be picked, because a perfect square has every prime to an even power (2⁴ = (2²)², 3² = 3 × 3).</SameIdea>
          <PowerMenu fs={fs} allowed={(_, k) => at < 1 || k % 2 === 0} proof="exponents" label={at >= 1 ? "even choices" : "choices"} />
          {at >= 2 ? <p className="qa-big" data-proof="count">{evens.map((x) => x.length).join(" × ")} = <b>{count}</b></p> : null}
          {at >= 3 ? (
            <div className="qa-box" data-proof="list">
              <p className="qa-box-label">The {count} square factors</p>
              <QChips label="Square factors" items={squares.map((s) => ({ text: fmt(s), tone: "ok", key: s }))} />
            </div>
          ) : null}
          {at >= 2 ? <QResult proof="answer"><b>{count}</b> perfect-square factors</QResult> : <QResult state="wait">square factors = ?</QResult>}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at].split("\n").join(" ")}`} label="Count the square factors" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qfactors"
        conceptId="q-fc-square"
        revealed={steps.moved || n !== 3600}
        items={[
          { kind: "choice", prompt: "A factor is a perfect square only if…", options: ["every prime in it has an even power", "it is even", "it ends in 0"], answer: 0, explain: "So we count only the even exponents.", hint: "Which exponent chips are green?", proof: '[data-proof="exponents"]' },
          { kind: "choice", prompt: "Even powers of 2 allowed in 3600 = 2⁴ × 3² × 5²?", options: ["0, 2, 4 → 3 choices", "2, 4 → 2 choices", "0, 1, 2, 3, 4 → 5 choices"], answer: 0, explain: "0 counts too: 2⁰ = 1.", hint: "Don't forget the power 0.", proof: '[data-proof="exponents"]' },
          { kind: "choice", prompt: "Square factors of 3600?", options: ["12", "45", "7"], answer: 0, explain: "3 × 2 × 2 = 12.", hint: "Multiply the amber counts.", proof: '[data-proof="count"]' },
        ]}
      />
    </>
  );
}
