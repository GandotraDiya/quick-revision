import { useState, type CSSProperties, type ReactNode } from "react";
import { DemoFrame } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel } from "./genaiPractice";
import { QBar, QChips, QIdea, QResult, fmt, toInt } from "./qKit";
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

/* ----------------------------------------------------------------- the one idea behind every Multiples question */

/**
 * Every concept in this topic is the same picture: the nth multiple of k is n groups of k. The strip names that
 * idea and says what this concept does with the groups (compare, add, find, count), so the four demos read as one.
 */
function SameIdea({ k, children }: { k: number; children: ReactNode }) {
  return <QIdea idea={`the nth multiple of ${k} is n groups of ${k}`}>{children}</QIdea>;
}

/* ----------------------------------------------------------------- 1. Gap between two multiples: two rows of groups */

export function GapDemo() {
  const [v, setV] = useState([9, 12, 25]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const [k, m, n] = v;
  const steps = useStepPlayer(4, "last", 1100);
  const at = steps.index;
  const d = n - m;
  const lines = [
    `The ${n}th multiple of ${k} is ${n} groups of ${k}: ${n} × ${k} = ${fmt(n * k)}.`,
    `The ${m}th multiple of ${k} is ${m} groups of ${k}: ${m} × ${k} = ${fmt(m * k)}.`,
    `Both rows start with the same ${m} groups. Subtracting takes those away.`,
    `What is left is ${n} − ${m} = ${d} groups of ${k}: ${d} × ${k} = ${fmt(d * k)}.`,
  ];
  const isDefault = v.join() === "9,12,25";
  const cells = (count: number, tone: (i: number) => string) =>
    Array.from({ length: count }, (_, i) => <span key={i} className={`qm-cell ${tone(i)}`} style={{ animationDelay: `${Math.min(i, 30) * 18}ms` }} />);

  return (
    <>
      <DemoFrame
        title="Gap between the 25th and 12th multiples of 9"
        caption="Each box is one group of 9. The 25th multiple is 25 boxes; the 12th is 12 boxes. The first 12 boxes are in both rows, so they cancel when you subtract. The 13 boxes left over are the gap: 13 × 9 = 117. You never need 225 or 108."
        controls={
          <>
            <TryOwn label="k, m, n" value={v.join(", ")} onValue={(t) => { setV(nums(t)); replay.replay(); }} check={listCheck(3, "9, 12, 25", ([a, b, c]) => (a < 2 || a > 50 ? "Keep k from 2 to 50." : b < 1 || c > 40 || b >= c ? "Use m smaller than n, with n up to 40, like 9, 12, 25." : null))} maxLength={12} examples={[{ value: "9, 12, 25" }, { value: "9, 5, 10" }, { value: "13, 76, 77" }]} />
            <PredictHint spec={{ question: "25 groups of 9 take away 12 groups of 9 leaves how many groups?", options: ["13", "12", "25"], answer: 0, explain: "25 − 12 = 13 groups, so the gap is 13 × 9." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n") + `\nShortcut: ${n}th multiple − ${m}th multiple = (${n} − ${m}) × ${k} = ${fmt(d * k)}.`} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${v.join()}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">
              {n} × {k} − {m} × {k}
            </p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea k={k}>Here we compare two group counts.</SameIdea>
          <div className="qm-groups" data-proof="groups" style={{ "--n": n } as CSSProperties} role="img" aria-label={`${n} groups of ${k} above ${m} groups of ${k}; the first ${m} groups match, ${d} groups are left over`}>
            <p className="qm-glabel">
              <b className="qm-key is-main" /> {n}th multiple = {n} groups of {k} = {fmt(n * k)}
            </p>
            <div className="qm-cells">{cells(n, (i) => (at >= 3 && i >= m ? "is-look" : at >= 2 && i < m ? "is-faint" : "is-main"))}</div>
            {at >= 1 ? (
              <>
                <div className="qm-cells">{cells(m, () => (at >= 2 ? "is-alt is-faint" : "is-alt"))}</div>
                <p className="qm-glabel">
                  <b className="qm-key is-alt" /> {m}th multiple = {m} groups of {k} = {fmt(m * k)}
                </p>
              </>
            ) : null}
            {at >= 2 ? (
              <div className="qm-cells qm-brackets">
                <span className="qm-bracket is-faint" style={{ gridColumn: `1 / span ${m}` }}>
                  {m} in both: cancel
                </span>
                {at >= 3 ? (
                  <span className="qm-bracket is-look" style={{ gridColumn: `${m + 1} / span ${d}` }} data-proof="extra">
                    {d} left
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
          {at >= 3 ? (
            <QResult proof="answer">
              ({n} − {m}) × {k} = {d} × {k} = <b>{fmt(d * k)}</b>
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
          { kind: "choice", prompt: "25th multiple of 9 − 12th multiple of 9 = ?", options: ["117", "108", "13"], answer: 0, explain: "(25 − 12) × 9 = 13 × 9 = 117.", hint: "Count the amber boxes left over, then multiply by 9.", proof: '[data-proof="answer"]' },
          { kind: "choice", prompt: "Why can we subtract 25 − 12 first?", options: ["Both multiples are made of groups of 9, and the first 12 groups cancel", "Because 9 is odd"], answer: 0, explain: "25 × 9 − 12 × 9 = (25 − 12) × 9: the 12 shared groups cancel, 13 groups stay.", hint: "Look at the faded boxes that are in both rows.", proof: '[data-proof="groups"]' },
          { kind: "choice", prompt: "Same idea: 40th multiple of 7 − 30th multiple of 7 = ?", options: ["70", "10", "280"], answer: 0, explain: "(40 − 30) × 7 = 10 × 7 = 70.", hint: "Type 7, 30, 40 in Try your own.", proof: '[data-proof="answer"]' },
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
          <SameIdea k={k}>
            Here we add group counts: 1 + 2 + … + {m} groups, then multiply by {k}.
          </SameIdea>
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
          { kind: "choice", context: "8 + 16 + … + 120 = 8 × (1 + 2 + … + 15). Draw 1 + 2 + … + 15 as a staircase of squares: column 1 has 1 square, column 2 has 2, up to 15. We use 1 + 2 + … + 15 = 15 × 16 / 2.", prompt: "Why divide 15 × 16 by 2?", options: ["Two staircases make the rectangle", "Every term is even"], answer: 0, explain: "Two copies of the staircase (one turned upside down) fit together into a 15 × 16 rectangle, so one staircase is half of it: 120.", hint: "Count the colours in the rectangle.", proof: '[data-proof="stairs"]' },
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
          <SameIdea k={k}>
            {r
              ? `Here we find the fewest groups that reach ${fmt(start)}: ${q} groups make only ${fmt(k * q)}, so we need ${q + 1}.`
              : `Here we find the fewest groups that reach ${fmt(start)}: ${q} groups land on it exactly.`}
          </SameIdea>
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
            <PredictHint spec={{ context: "⌊x⌋ means x rounded down to a whole number, so ⌊300/7⌋ counts the multiples of 7 from 1 to 300. To count multiples of 7 from 100 to 300 we work out ⌊300/7⌋ − ⌊99/7⌋.", question: "⌊300/7⌋ = 42 and ⌊99/7⌋ = 14. Why 99 and not 100?", options: ["To keep 100 itself in the count if it is a multiple", "Because 99 is odd"], answer: 0, explain: "We remove only the multiples below 100." }} guess={guess} onGuess={setGuess} revealed={steps.moved || !isDefault} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.join("\n")} highlights={[lines[at]]} />}
      >
        <div className="qa" key={`${v.join()}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">multiples of {k} up to {b}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea k={k}>
            Here we count whole groups: {upB} groups of {k} fit in {b}, and {upA} fit below {a}.
          </SameIdea>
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
