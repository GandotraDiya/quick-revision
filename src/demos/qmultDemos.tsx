import { useState } from "react";
import { DemoFrame } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel } from "./genaiPractice";
import { QBar, QChips, QLine, QResult, fmt, toInt, type LineMark } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

const nums = (text: string) => text.split(/[,\s]+/).filter(Boolean).map(toInt);

/** "Type 3 whole numbers like 9, 12, 25" style checks. */
function listCheck(count: number, sample: string, rules: (v: number[]) => string | null) {
  return (text: string) => {
    const parts = text.split(/[,\s]+/).filter(Boolean);
    if (parts.length !== count) return `Type ${count} whole numbers with commas, like ${sample}.`;
    if (parts.some((p) => !/^\d+$/.test(p))) return `Use whole numbers only, like ${sample}.`;
    return rules(parts.map(Number));
  };
}

/* ----------------------------------------------------------------- 1. Multiples line: the gap between two multiples */

export function GapDemo() {
  const [v, setV] = useState([9, 12, 25]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [k, m, n] = v;
  const steps = useStepPlayer(3, "last", 900);
  const at = steps.index;
  const top = n + 2;
  const marks: LineMark[] = Array.from({ length: top }, (_, i) => i + 1).map((i) => ({
    value: i * k,
    tone: i === m && at >= 0 ? "main" : i === n && at >= 1 ? "alt" : i > m && i < n && at >= 2 ? "look" : "faint",
    label: i === m ? `${m}th = ${fmt(m * k)}` : i === n && at >= 1 ? `${n}th = ${fmt(n * k)}` : undefined,
  }));
  const lines = [
    `The ${m}th multiple of ${k} is ${m} × ${k} = ${fmt(m * k)}.`,
    `The ${n}th multiple of ${k} is ${n} × ${k} = ${fmt(n * k)}.`,
    `Between them are ${n} − ${m} = ${n - m} steps of ${k}: (${n} − ${m}) × ${k} = ${n - m} × ${k} = ${fmt((n - m) * k)}.`,
  ];
  const isDefault = v.join() === "9,12,25";

  return (
    <>
      <DemoFrame
        title="Multiples line: the 12th and 25th multiples of 9"
        caption="Each dot is the next multiple of 9, one step of 9 apart. From the 12th to the 25th there are 25 − 12 = 13 steps, so the gap is 13 × 9 = 117. No need to work out both multiples."
        controls={
          <>
            <TryOwn label="k, m, n" value={v.join(", ")} onValue={(t) => { setV(nums(t)); replay.replay(); }} check={listCheck(3, "9, 12, 25", ([a, b, c]) => (a < 2 || a > 50 ? "Keep k from 2 to 50." : b < 1 || c > 40 || b >= c ? "Use m smaller than n, with n up to 40, like 9, 12, 25." : null))} maxLength={12} examples={[{ value: "9, 12, 25" }, { value: "9, 5, 10" }, { value: "13, 76, 77" }]} />
            <PredictHint spec={{ question: "How many steps of 9 from the 12th multiple to the 25th?", options: ["13", "12", "25"], answer: 0, explain: "25 − 12 = 13 steps." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nShortcut: ${n}th multiple − ${m}th multiple = (${n} − ${m}) × ${k} = ${fmt((n - m) * k)}.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${v.join()}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">multiples of {k}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <QLine min={0} max={top * k} ends={false} marks={marks} label={`Multiples of ${k} on a number line`} span={at >= 2 ? { from: m * k, to: n * k, text: `${n - m} × ${k} = ${fmt((n - m) * k)}` } : undefined} proof="line" />
          {at >= 2 ? (
            <QResult proof="answer">
              ({n} − {m}) × {k} = <b>{fmt((n - m) * k)}</b>
            </QResult>
          ) : (
            <QResult state="wait">gap = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Find the gap" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qmult"
        conceptId="q-mu-diff"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "25th multiple of 9 − 12th multiple of 9 = ?", options: ["117", "108", "13"], answer: 0, explain: "(25 − 12) × 9 = 13 × 9 = 117.", hint: "Count the amber steps, then multiply by 9.", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "Why does the shortcut work?", options: ["Neighbouring multiples are always 9 apart", "Multiples double each time"], answer: 0, explain: "Each step along the line adds 9, so 13 steps add 13 × 9.", hint: "Look at the spacing of the dots.", proof: '[data-proof="line"]' },
          { kind: "choice", prompt: "The 12th multiple of 9 is…", options: ["108", "117", "21"], answer: 0, explain: "12 × 9 = 108.", hint: "Read the teal label.", proof: '[data-proof="line"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Sum of multiples: staircase → rectangle */

export function StaircaseDemo() {
  const [v, setV] = useState([8, 120]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [k, last] = v;
  const m = last / k;
  const half = (m * (m + 1)) / 2;
  const sum = k * half;
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const lines = [
    `${k} + ${2 * k} + … + ${last}: each term is ${k} × (1, 2, …, ${m}), because ${last} = ${k} × ${m}.`,
    `Stack 1, 2, …, ${m} blocks as a staircase. Put a second copy upside down on top.`,
    `Together they make a ${m} × ${m + 1} rectangle, so one staircase = ${m} × ${m + 1} / 2 = ${half}.`,
    `Sum = ${k} × (1 + 2 + … + ${m}) = ${k} × (${m} × ${m + 1} / 2) = ${k} × ${half} = ${fmt(sum)}.`,
  ];
  const C = 10;
  const isDefault = v.join() === "8,120";

  return (
    <>
      <DemoFrame
        title="Sum of multiples: 8 + 16 + … + 120"
        caption="Take 8 out of every term: 8 × (1 + 2 + … + 15). The teal staircase is 1 + 2 + … + 15. A blue copy turned upside down fills a 15 × 16 rectangle, so one staircase is 15 × 16 / 2 = 120, and the sum is 8 × 120 = 960."
        controls={
          <>
            <TryOwn label="k, last multiple" value={v.join(", ")} onValue={(t) => { setV(nums(t)); replay.replay(); }} check={listCheck(2, "8, 120", ([a, b]) => (a < 1 || a > 100 ? "Keep k from 1 to 100." : b % a ? `${b} is not a multiple of ${a}. Try ${a * 15}.` : b / a < 2 || b / a > 40 ? "Use 2 to 40 terms, like 8, 120." : null))} maxLength={10} examples={[{ value: "8, 120" }, { value: "6, 198" }]} />
            <PredictHint spec={{ question: "120 = 8 × ?, so how many terms are there?", options: ["15", "120", "8"], answer: 0, explain: "8 × 15 = 120: the terms are 8 × 1 up to 8 × 15." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n")} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${v.join()}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{k} × (1 + 2 + … + {m})</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <figure className="qm-stairs" data-proof="stairs">
            <svg viewBox={`0 0 ${m * C} ${(m + 1) * C}`} role="img" aria-label={`Staircase of 1 to ${m} blocks${at >= 1 ? ` with an upside-down copy making a ${m} by ${m + 1} rectangle` : ""}`}>
              {Array.from({ length: m }, (_, c) =>
                Array.from({ length: m + 1 }, (_, r) => {
                  const fromBottom = m - r; // row index counted from the bottom, 0 … m
                  const inStair = fromBottom < c + 1;
                  if (!inStair && at < 1) return null;
                  return <rect key={`${c}-${r}`} x={c * C} y={r * C} width={C} height={C} className={inStair ? "qm-block" : "qm-block is-copy"} style={{ animationDelay: `${Math.min(c * 30, 600)}ms` }} />;
                }),
              )}
            </svg>
            <figcaption className="qa-note">{at >= 2 ? `${m} wide × ${m + 1} tall = ${m * (m + 1)} blocks; half = ${half}` : at >= 1 ? "Teal: 1 + 2 + … + " + m + ". Blue: the same staircase upside down." : `Column j has j blocks; each block stands for ${k}.`}</figcaption>
          </figure>
          {at >= 3 ? (
            <QResult proof="answer">
              {k} × {half} = <b>{fmt(sum)}</b>
            </QResult>
          ) : (
            <QResult state="wait">sum = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Pair the staircase into a rectangle" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qmult"
        conceptId="q-mu-sum"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "8 + 16 + … + 120 = 8 × (1 + 2 + … + ?)", options: ["15", "120", "16"], answer: 0, explain: "120 = 8 × 15.", hint: "How many columns does the staircase have?", proof: '[data-proof="stairs"]' },
          { kind: "choice", prompt: "Why divide 15 × 16 by 2?", options: ["Two staircases make the rectangle", "Every term is even"], answer: 0, explain: "The teal and blue staircases together fill 15 × 16, so one is half.", hint: "Count the colours in the rectangle.", proof: '[data-proof="stairs"]' },
          { kind: "choice", prompt: "8 + 16 + … + 120 = ?", options: ["960", "1920", "120"], answer: 0, explain: "8 × 120 = 960.", hint: "Multiply one staircase (120) by 8.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Smallest n-digit multiple */

export function SmallestDemo() {
  const [v, setV] = useState([13, 4]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [k, d] = v;
  const start = 10 ** (d - 1);
  const q = Math.floor(start / k);
  const r = start % k;
  const ans = r === 0 ? start : k * (q + 1);
  const steps = useStepPlayer(3, "last", 1000);
  const at = steps.index;
  const lines = [
    `The smallest ${d}-digit number is ${fmt(start)}.`,
    `${fmt(start)} ÷ ${k} = ${q} remainder ${r}.`,
    r === 0 ? `No remainder, so ${fmt(start)} itself is a multiple of ${k}.` : `${fmt(start)} is ${r} past ${k} × ${q} = ${fmt(k * q)}. The next multiple is ${k} × ${q + 1} = ${fmt(ans)} (that is ${fmt(start)} + ${k - r}).`,
  ];
  const isDefault = v.join() === "13,4";

  return (
    <>
      <DemoFrame
        title="Smallest 4-digit multiple of 13"
        caption="Start at 1000, the smallest 4-digit number. 1000 ÷ 13 leaves remainder 12, so 1000 sits just past 13 × 76. Jump forward to the next multiple: 13 × 77 = 1001."
        controls={
          <>
            <TryOwn label="k, number of digits" value={v.join(", ")} onValue={(t) => { setV(nums(t)); replay.replay(); }} check={listCheck(2, "13, 4", ([a, b]) => (a < 2 || a > 999 ? "Keep k from 2 to 999." : b < 2 || b > 7 ? "Use 2 to 7 digits." : 10 ** (b - 1) < a ? `${a} is bigger than the smallest ${b}-digit number. Use more digits.` : null))} maxLength={7} examples={[{ value: "13, 4" }, { value: "7, 3" }, { value: "13, 3" }]} />
            <PredictHint spec={{ question: "1000 ÷ 13 = 76 remainder 12. Is 1000 a multiple of 13?", options: ["No: move up to 13 × 77", "Yes"], answer: 0, explain: "A remainder means it is not a multiple; the next one is 13 × 77 = 1001." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nSo the answer is ${fmt(ans)}.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${v.join()}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{fmt(start)} ÷ {k}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          {at >= 1 ? (
            <p className="qa-big qd-line" data-proof="division">
              {fmt(start)} = {k} × {q} + <b className={r ? "qm-rem" : undefined}>{r}</b>
            </p>
          ) : null}
          <div className="qa-row qm-jump" data-proof="line" role="img" aria-label={r ? `${fmt(k * q)} is ${k} × ${q}; 1000 is ${r} past it; the next multiple is ${fmt(ans)}` : `${fmt(start)} is a multiple of ${k}`}>
            {r ? (
              <>
                <span className="qa-chip is-faint">
                  {k} × {q} = {fmt(k * q)}
                  <small>{String(k * q).length} digits</small>
                </span>
                <span className="qm-arrow">+{r} →</span>
                <span className="qa-chip is-look">{fmt(start)}</span>
                {at >= 2 ? (
                  <>
                    <span className="qm-arrow">+{k - r} →</span>
                    <span className="qa-chip is-ok">
                      {k} × {q + 1} = {fmt(ans)}
                    </span>
                  </>
                ) : null}
              </>
            ) : (
              <span className="qa-chip is-ok">
                {k} × {q} = {fmt(start)}
              </span>
            )}
          </div>
          {at >= 2 ? (
            <QResult proof="answer">
              smallest {d}-digit multiple of {k} = <b>{fmt(ans)}</b>
            </QResult>
          ) : (
            <QResult state="wait">answer = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Find the smallest multiple" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qmult"
        conceptId="q-mu-smallest"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "1000 ÷ 13 = ?", options: ["76 remainder 12", "77 remainder 1", "76 remainder 1"], answer: 0, explain: "13 × 76 = 988, and 1000 − 988 = 12.", hint: "Read the division line.", proof: '[data-proof="division"]' },
          { kind: "choice", prompt: "Smallest 4-digit multiple of 13?", options: ["1001", "1000", "988"], answer: 0, explain: "The next multiple after 988 is 13 × 77 = 1001.", hint: "Which green dot is past 1000?", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "Why not 988 = 13 × 76?", options: ["It has only 3 digits", "It is not a multiple of 13"], answer: 0, explain: "988 is below 1000, so it is not a 4-digit number.", hint: "Look where 988 sits compared with 1000.", proof: '[data-proof="line"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Counting multiples in a range */

export function CountDemo() {
  const [v, setV] = useState([7, 100, 300]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [k, a, b] = v;
  const upB = Math.floor(b / k);
  const upA = Math.floor((a - 1) / k);
  const steps = useStepPlayer(3, "last", 1000);
  const at = steps.index;
  const lines = [
    `Multiples of ${k} up to ${b}: ⌊${b} / ${k}⌋ = ${upB}.`,
    `Up to ${a - 1}: ⌊${a - 1} / ${k}⌋ = ${upA}. These are below ${a}, so grey them out.`,
    `Multiples of ${k} between ${a} and ${b} = ${upB} − ${upA} = ${upB - upA}.`,
  ];
  const isDefault = v.join() === "7,100,300";

  return (
    <>
      <DemoFrame
        title="Counting multiples of 7 from 100 to 300"
        caption="Every chip is a multiple of 7 up to 300: there are ⌊300/7⌋ = 42. The ones below 100 (⌊99/7⌋ = 14) are greyed out. The teal chips left are the answer: 42 − 14 = 28."
        controls={
          <>
            <TryOwn label="k, from, to" value={v.join(", ")} onValue={(t) => { setV(nums(t)); replay.replay(); }} check={listCheck(3, "7, 100, 300", ([x, y, z]) => (x < 2 || x > 100 ? "Keep k from 2 to 100." : y < 1 || y >= z ? "The range must go up, like 100 to 300." : z / x > 80 ? "That makes too many chips. Use a bigger k or a smaller range." : null))} maxLength={14} examples={[{ value: "7, 100, 300" }, { value: "6, 1, 200" }, { value: "7, 1, 300" }]} />
            <PredictHint spec={{ question: "⌊300/7⌋ = 42 and ⌊99/7⌋ = 14. Why 99 and not 100?", options: ["To keep 100 itself in the count if it is a multiple", "Because 99 is odd"], answer: 0, explain: "We remove only the multiples below 100." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n")} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${v.join()}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">multiples of {k} up to {b}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <div data-proof="chips">
            <QChips label={`Multiples of ${k} up to ${b}`} items={Array.from({ length: upB }, (_, i) => (i + 1) * k).map((x) => ({ text: x, key: x, tone: x < a && at >= 1 ? "faint" : at >= 2 ? "main" : undefined }))} />
          </div>
          <div className="qa-row">
            <span className="qa-chip">up to {b}: {upB}</span>
            {at >= 1 ? <span className="qa-chip is-faint">below {a}: {upA}</span> : null}
            {at >= 2 ? <span className="qa-chip is-main">{a} to {b}: {upB - upA}</span> : null}
          </div>
          {at >= 2 ? (
            <QResult proof="answer">
              ⌊{b}/{k}⌋ − ⌊{a - 1}/{k}⌋ = {upB} − {upA} = <b>{upB - upA}</b>
            </QResult>
          ) : (
            <QResult state="wait">count = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Count the multiples" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qmult"
        conceptId="q-mu-count"
        revealed={steps.moved || !isDefault}
        items={[
          { kind: "choice", prompt: "How many multiples of 7 up to 300?", options: ["42", "43", "300"], answer: 0, explain: "⌊300 / 7⌋ = 42 (7 × 42 = 294).", hint: "Count all the chips.", proof: '[data-proof="chips"]' },
          { kind: "choice", prompt: "Multiples of 7 between 100 and 300?", options: ["28", "42", "14"], answer: 0, explain: "42 − 14 = 28.", hint: "Teal chips only.", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "Multiples of 6 from 1 to 200: how many?", options: ["33", "34", "32"], answer: 0, explain: "⌊200 / 6⌋ = 33; the last is 198.", hint: "Try the 6, 1, 200 chip.", proof: '[data-proof="chips"]' },
        ]}
      />
    </>
  );
}
