import "../styles/q-qdiv.css";
import { useState, type ReactNode } from "react";
import { DemoFrame } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel, type Challenge, type PredictSpec } from "./genaiPractice";
import { DigitPicker, QBar, QChips, QIdea, QLine, QResult, fmt, lcm, toInt } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

/* ----------------------------------------------------------------- the one idea behind every rule */

/**
 * Every divisibility rule is the same move: split the number into a part that is surely a multiple of d, plus a
 * small leftover. Only the leftover decides. The strip names that idea and says what this concept does with it.
 */
function SameIdea({ children }: { children: ReactNode }) {
  return <QIdea idea="a number = (a part that is surely a multiple of d) + (a small leftover), and only the leftover decides">{children}</QIdea>;
}

/* ----------------------------------------------------------------- maths */

const yn = (ok: boolean) => (ok ? "yes" : "no");

type Split = { d: number; sure: bigint; left: bigint; leftName: string; why: string };

/** Split N = sure part (a multiple of d for a reason we can see) + leftover. The leftover has the same remainder as N. */
function splitFor(digits: string, d: 2 | 3 | 4 | 8 | 9 | 11): Split {
  const N = BigInt(digits);
  const ds = digits.split("").map(Number);
  const tail = (k: number) => BigInt(digits.slice(-k));
  if (d === 2) return { d, sure: N - tail(1), left: tail(1), leftName: "last digit", why: "10 = 2 × 5, so every ten is a multiple of 2. Only the units digit is left." };
  if (d === 4) return { d, sure: N - tail(2), left: tail(2), leftName: "last two digits", why: "100 = 4 × 25, so every hundred is a multiple of 4. Only the last two digits are left." };
  if (d === 8) return { d, sure: N - tail(3), left: tail(3), leftName: "last three digits", why: "1000 = 8 × 125, so every thousand is a multiple of 8. Only the last three digits are left." };
  if (d === 11) {
    const e = elevenSums(digits);
    const left = BigInt(e.diff);
    return { d, sure: N - left, left, leftName: "odd-place sum − even-place sum", why: "10 = 11 − 1, 100 = 99 + 1, 1000 = 1001 − 1, …: each digit leaves +itself or −itself in turn." };
  }
  const S = BigInt(ds.reduce((a, b) => a + b, 0));
  return { d, sure: N - S, left: S, leftName: "digit sum", why: `10 = 9 + 1, 100 = 99 + 1, 1000 = 999 + 1, …: 99…9 is a multiple of ${d}, so each digit leaves just itself. The leftover is the digit sum.` };
}

const signed = (x: bigint) => (x < 0n ? `− ${fmt(-x)}` : `+ ${fmt(x)}`);

/** "73,416 = 73,400 + 16" with the sure part faint and the leftover amber. */
function SplitLine({ s, digits }: { s: Split; digits: string }) {
  const ok = s.left % BigInt(s.d) === 0n;
  return (
    <div className="qdv-split">
      <p className="qa-row qa-mono" aria-label={`${digits} = ${s.sure} ${signed(s.left)}`}>
        <span className="qa-chip">{fmt(BigInt(digits))}</span>=<span className="qa-chip is-faint" title={`a multiple of ${s.d}`}>{fmt(s.sure)}</span>
        {s.left < 0n ? "−" : "+"}
        <span className={`qa-chip ${ok ? "is-ok" : "is-look"}`}>{fmt(s.left < 0n ? -s.left : s.left)}</span>
      </p>
      <p className="qa-note">
        Faint part: surely a multiple of {s.d}. {s.why} Leftover ({s.leftName}) = {s.left < 0n ? `−${fmt(-s.left)}` : fmt(s.left)}
        {ok ? `, a multiple of ${s.d} → divisible ✓` : `, not a multiple of ${s.d} → not divisible ✗`}
      </p>
    </div>
  );
}

/** The "why" panel for one row of the checker: one split, or two splits for 6 = 2 × 3 and 12 = 3 × 4. */
function WhyPanel({ digits, d }: { digits: string; d: number }) {
  const parts: (2 | 3 | 4 | 8 | 9 | 11)[] = d === 6 ? [2, 3] : d === 12 ? [3, 4] : [d as 2 | 3 | 4 | 8 | 9 | 11];
  return (
    <div className="qa-box is-look" data-proof="split">
      <p className="qa-box-label">{parts.length > 1 ? `Why: ${d} = ${parts[0]} × ${parts[1]} (co-prime), so both leftovers must be 0` : `Why the rule for ${d} works`}</p>
      {parts.map((p) => (
        <div key={p}>
          {parts.length > 1 ? <p className="qa-box-label">Part {p}</p> : null}
          <SplitLine s={splitFor(digits, p)} digits={digits} />
        </div>
      ))}
    </div>
  );
}

/** Digits counted from the right: position 1 is the units digit. */
function elevenSums(digits: string) {
  const rev = digits.split("").reverse().map(Number);
  const odd = rev.filter((_, i) => i % 2 === 0);
  const even = rev.filter((_, i) => i % 2 === 1);
  const so = odd.reduce((a, b) => a + b, 0);
  const se = even.reduce((a, b) => a + b, 0);
  return { odd, even, so, se, diff: so - se, ok: (so - se) % 11 === 0 };
}

type Rule = { d: number; look: "last1" | "last2" | "last3" | "all" | "alt"; ok: boolean; work: string; rule: string };

function rulesFor(digits: string, list: number[]): Rule[] {
  const ds = digits.split("").map(Number);
  const S = ds.reduce((a, b) => a + b, 0);
  const sumText = `${ds.join(" + ")} = ${S}`;
  const last = (k: number) => Number(digits.slice(-k));
  const by2 = ds[ds.length - 1] % 2 === 0;
  const by3 = S % 3 === 0;
  const by4 = last(2) % 4 === 0;
  const e = elevenSums(digits);
  const make: Record<number, () => Rule> = {
    2: () => ({ d: 2, look: "last1", ok: by2, rule: "Last digit even", work: `the last digit is ${ds[ds.length - 1]}, which is ${by2 ? "even" : "odd"}, so ${yn(by2)}.` }),
    3: () => ({ d: 3, look: "all", ok: by3, rule: "Digit sum ÷ 3", work: `digit sum = ${sumText}, which is ${by3 ? "" : "not "}divisible by 3, so ${yn(by3)}.` }),
    4: () => ({ d: 4, look: "last2", ok: by4, rule: "Last two digits ÷ 4", work: `the last two digits are ${digits.slice(-2)}, and ${by4 ? `${last(2)} ÷ 4 = ${last(2) / 4}` : `${last(2)} ÷ 4 leaves remainder ${last(2) % 4}`}, so ${yn(by4)}.` }),
    6: () => ({ d: 6, look: "all", ok: by2 && by3, rule: "Both 2 and 3", work: `the number is ${by2 ? "even (divisible by 2)" : "odd (not divisible by 2)"}${by2 ? (by3 ? `, and its digit sum ${S} is divisible by 3. So it is divisible by 6.` : `, but its digit sum is ${sumText}, which is not divisible by 3. So it is not divisible by 6.`) : ". So it is not divisible by 6."}` }),
    8: () => {
      const t = last(3);
      const ok = t % 8 === 0;
      return { d: 8, look: "last3", ok, rule: "Last three digits ÷ 8", work: `the last three digits are ${digits.slice(-3)}, and ${ok ? `${t} ÷ 8 = ${t / 8}` : `${t} ÷ 8 leaves remainder ${t % 8}`}, so ${yn(ok)}.` };
    },
    9: () => ({ d: 9, look: "all", ok: S % 9 === 0, rule: "Digit sum ÷ 9", work: `the digit sum ${S} is ${S % 9 === 0 ? "divisible by 9, so yes" : `not divisible by 9, so no (remainder ${S % 9})`}.` }),
    11: () => ({ d: 11, look: "alt", ok: e.ok, rule: "Odd − even positions", work: `from the right, the odd positions are ${e.odd.join(", ")} (sum ${e.so}) and the even positions are ${e.even.join(", ") || "none"} (sum ${e.se}). The difference is ${e.diff < 0 ? `−${-e.diff}` : e.diff}, which is ${e.ok ? "" : "not "}0 or a multiple of 11, so ${yn(e.ok)}.` }),
    12: () => ({ d: 12, look: "all", ok: by3 && by4, rule: "Both 3 and 4", work: by3 && by4 ? "the number is divisible by both 3 and 4 (which are co-prime), so yes." : `it is ${by3 ? "" : "not "}divisible by 3 and ${by4 ? "" : "not "}divisible by 4, so no (it needs both).` }),
  };
  return list.map((d) => make[d]());
}

function Digits({ digits, look }: { digits: string; look: Rule["look"] | null }) {
  const n = digits.length;
  return (
    <div className="qa-digits" aria-label={`Digits of ${digits}`} data-proof="digits">
      {digits.split("").map((ch, i) => {
        const fromRight = n - i;
        let tone = "";
        if (look === "all") tone = "is-look";
        else if (look === "last1" && fromRight <= 1) tone = "is-look";
        else if (look === "last2" && fromRight <= 2) tone = "is-look";
        else if (look === "last3" && fromRight <= 3) tone = "is-look";
        else if (look === "alt") tone = fromRight % 2 ? "is-main" : "is-alt";
        else if (look) tone = "is-faint";
        return (
          <span key={i} className={`qa-digit ${tone}`}>
            <b>{ch}</b>
            <small>{look === "alt" ? fromRight : " "}</small>
          </span>
        );
      })}
    </div>
  );
}

const NUM_CHECK = (t: string) => {
  const c = t.replace(/,/g, "").trim();
  if (!/^\d+$/.test(c)) return "Type a whole number (commas are fine), like 73,416.";
  if (c.length < 2 || c.length > 12) return "Use 2 to 12 digits.";
  return null;
};

/* ----------------------------------------------------------------- 1. Divisibility checker (concepts: rules, combined) */

function CheckerView({ conceptId, start, examples, title, caption, predict, challenges, extra, idea }: { conceptId: string; start: string; examples: { value: string; label?: string }[]; title: string; caption: string; predict: PredictSpec; challenges: Challenge[]; extra?: ReactNode; idea: ReactNode }) {
  const [digits, setDigits] = useState(start);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const rules = rulesFor(digits, [2, 3, 4, 6, 8, 9, 11, 12]);
  const steps = useStepPlayer(rules.length, "last", 900);
  const at = steps.index;
  const N = BigInt(digits);
  const passed = rules.filter((r) => r.ok).map((r) => r.d);

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn label="Your number" value={digits} onValue={(v) => { setDigits(v.replace(/,/g, "").trim().replace(/^0+(?=\d)/, "")); replay.replay(); }} check={NUM_CHECK} maxLength={16} inputMode="numeric" examples={examples} />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={steps.moved || digits !== start} />
          </>
        }
        footer={<PromptPanel label="Working" code={rules.map((r) => `By ${r.d}: ${r.work}`).join("\n") + `\nDivisible by: ${passed.join(", ") || "none of these"}.`} highlights={[`By ${rules[at].d}: ${rules[at].work}`]} />}
      >
        <div className="qa" key={`${digits}-${replay.key}`}>
          <QBar>
            <p>
              Testing {fmt(N)} · rule for <b>{rules[at].d}</b> looks at the highlighted digits
            </p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>{idea}</SameIdea>
          <Digits digits={digits} look={rules[at].look} />
          <WhyPanel digits={digits} d={rules[at].d} />
          <div className="qa-table-wrap" data-proof="rules">
            <table className="qa-table qd-rules">
              <thead>
                <tr>
                  <th scope="col">By</th>
                  <th scope="col">Rule</th>
                  <th scope="col">Result</th>
                  <th scope="col" title="Exact remainder">Rem.</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r, i) => (
                  <tr key={r.d} className={i === at ? "is-look" : undefined} data-proof={`row-${r.d}`} onClick={() => steps.go(i)}>
                    <td className="is-main">{r.d}</td>
                    <td className="qd-rule">{r.rule}</td>
                    <td className={i <= at ? (r.ok ? "is-ok" : "is-bad") : undefined}>{i <= at ? (r.ok ? "✓ yes" : "✗ no") : "…"}</td>
                    <td className="qd-exact">{i <= at ? `r ${(N % BigInt(r.d)).toString()}` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {extra}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: by ${rules[at].d}: ${rules[at].work}`} label="Test each divisor" />
        </div>
      </DemoFrame>
      <PracticeDock topicId="qdiv" conceptId={conceptId} revealed={steps.moved || digits !== start} items={challenges} />
    </>
  );
}

export function CheckerDemo() {
  return (
    <CheckerView
      conceptId="q-dv-rules"
      start="73416"
      examples={[{ value: "73416", label: "73,416" }, { value: "5412", label: "5412" }, { value: "3716", label: "3,716" }]}
      title="Divisibility checker: 73,416 items"
      caption="Each rule splits 73,416 into a part that is surely a multiple of the divisor (faint) and a small leftover (amber). For 8: 73,000 is a multiple of 8 because 1000 = 8 × 125, so only 416 matters, and 416 ÷ 8 = 52. The table collects the verdicts; the remainder column shows the leftover gives the same remainder as the whole number."
      idea="Here each rule is a quick way to find the leftover for one divisor. Step through the rows and watch the split change."
      predict={{ question: "73,416 has digit sum 21. Is it divisible by 9?", options: ["Yes", "No"], answer: 1, explain: "21 is not divisible by 9 (remainder 3)." }}
      challenges={[
        { kind: "choice", prompt: "The rule for 8 looks at…", options: ["the last three digits", "the last two digits", "the digit sum"], answer: 0, explain: "416 ÷ 8 = 52, so 73,416 is divisible by 8.", hint: "Step to the 8 row and watch which digits light up.", proof: '[data-proof="row-8"]' },
        { kind: "choice", context: "We pack 73,416 items into boxes that each hold the same number of items. A box size works only if no items are left over.", prompt: "Which box size leaves items over for 73,416?", options: ["9", "4", "12"], answer: 0, explain: "The digit sum 21 is not divisible by 9 (remainder 3), so boxes of 9 leave items over. 73,416 passes the tests for 4 (16) and for 12 (both 3 and 4).", hint: "Find the ✗ in the table.", proof: '[data-proof="row-9"]' },
        { kind: "choice", prompt: "Smallest digit d with 54d2 divisible by 3?", options: ["1", "0", "2"], answer: 0, explain: "5 + 4 + d + 2 = 11 + d; d = 1 gives 12. Try the 5412 chip.", hint: "11 + d must be divisible by 3.", proof: '[data-proof="row-3"]' },
      ]}
    />
  );
}

export function CombinedDemo() {
  const common = Array.from({ length: 5 }, (_, i) => (i + 1) * lcm(4, 10));
  return (
    <CheckerView
      conceptId="q-dv-combined"
      start="512632"
      examples={[{ value: "512632", label: "5,12,632" }, { value: "73416", label: "73,416" }, { value: "2728", label: "2,728" }]}
      title="Combined rules: 6 needs 2 and 3, 12 needs 3 and 4"
      caption="Step to the 6 and 12 rows: the divisor itself splits into co-prime parts (6 = 2 × 3, 12 = 3 × 4), and each part has its own leftover. 5,12,632 is even, so the 2-leftover is 0, but its digit sum 19 leaves 1 on ÷ 3, so it is not divisible by 6."
      idea="Here we split the divisor too: 6 = 2 × 3 and 12 = 3 × 4 (co-prime parts), so both leftovers must be 0."
      predict={{ question: "5,12,632 is even. Is it divisible by 6?", options: ["Yes, it is even", "No, the digit sum 19 fails"], answer: 1, explain: "6 needs both 2 and 3; 19 is not divisible by 3." }}
      challenges={[
        { kind: "choice", prompt: "Is 5,12,632 divisible by 6?", options: ["No", "Yes"], answer: 0, explain: "It is even, but its digit sum 19 is not divisible by 3.", hint: "6 needs both the 2 row and the 3 row to pass.", proof: '[data-proof="row-6"]' },
        { kind: "choice", prompt: "5,12,632 is divisible by…", options: ["8 only", "6 and 8", "8 and 11"], answer: 0, explain: "632 ÷ 8 = 79 exactly; the 6 and 11 tests fail.", hint: "Read the 6, 8 and 11 rows.", proof: '[data-proof="rules"]' },
        { kind: "choice", prompt: "A number is a multiple of 4 and of 10. It must certainly be a multiple of…", options: ["20", "40", "14"], answer: 0, explain: "LCM(4, 10) = 20. 20 itself is not a multiple of 40.", hint: "Look at the common multiples of 4 and 10 below the table.", proof: '[data-proof="lcm"]' },
      ]}
      extra={
        <div className="qa-box" data-proof="lcm">
          <p className="qa-box-label">Multiples of both 4 and 10 (F3)</p>
          <QChips label="Common multiples of 4 and 10" items={common.map((c) => ({ text: c, tone: c === 20 ? "ok" : c % 40 === 0 ? "alt" : "main", key: c }))} />
          <p className="qa-note">All are multiples of LCM(4, 10) = 20. 20 and 60 are not multiples of 40, so 40 is not certain.</p>
        </div>
      }
    />
  );
}

/* ----------------------------------------------------------------- 2. Rule for 11 */

export function ElevenDemo() {
  const [digits, setDigits] = useState("2728");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const e = elevenSums(digits);
  const steps = useStepPlayer(5, "last", 1000);
  const at = steps.index;
  const exact = BigInt(digits) % 11n;
  const diffText = e.diff < 0 ? `−${-e.diff}` : String(e.diff);
  const line = `(${e.odd.join(" + ")}) − (${e.even.join(" + ") || "0"}) = ${e.so} − ${e.se} = ${diffText}`;
  const verdict = e.ok ? `${diffText} is ${e.diff === 0 ? "0" : "a multiple of 11"}, so ${fmt(BigInt(digits))} is divisible by 11.` : `${diffText} is not 0 or a multiple of 11, so ${fmt(BigInt(digits))} is not divisible by 11.`;
  // Place values from the units up, the same order as the position numbers: 1 = 0 + 1, 10 = 11 − 1, 100 = 99 + 1, …
  const places = digits.split("").map((ch, i) => {
    const pos = digits.length - i; // 1 = units
    const plus = pos % 2 === 1;
    const value = 10n ** BigInt(pos - 1);
    const near = plus ? value - 1n : value + 1n;
    return { pos, plus, digit: Number(ch), text: `${fmt(value)} = ${fmt(near)} ${plus ? "+" : "−"} 1` };
  }).reverse();
  const captions = [
    "Step 1: number the digits from the right. Odd positions (1, 3, 5, …) are teal, even positions (2, 4, 6, …) are blue.",
    `Step 2: add the odd-position digits: ${e.odd.join(" + ")} = ${e.so}.`,
    `Step 3: add the even-position digits: ${e.even.join(" + ") || "0"} = ${e.se}.`,
    `Step 4: take the difference: ${e.so} − ${e.se} = ${diffText}.`,
    `Step 5: ${verdict}`,
  ];

  return (
    <>
      <DemoFrame
        title="Rule for 11: alternating positions"
        caption="Why alternate signs? 1 = 0 + 1, 10 = 11 − 1, 100 = 99 + 1, 1000 = 1001 − 1: every place value is a multiple of 11 plus or minus 1. So 2,728 = (multiple of 11) + 8 − 2 + 7 − 2. The teal digits (odd positions) add, the blue ones (even positions) subtract. The leftover 15 − 4 = 11 is a multiple of 11, so 2,728 is divisible by 11."
        controls={
          <>
            <TryOwn label="Your number" value={digits} onValue={(v) => { setDigits(v.replace(/,/g, "").trim().replace(/^0+(?=\d)/, "")); replay.replay(); }} check={NUM_CHECK} maxLength={16} inputMode="numeric" examples={[{ value: "2728", label: "2,728" }, { value: "512632", label: "5,12,632" }, { value: "347347" }]} />
            <PredictHint spec={{ question: "2,728: (8 + 7) − (2 + 2) = ?", options: ["11", "4", "19"], answer: 0, explain: "15 − 4 = 11, a multiple of 11." }} guess={guess} onGuess={setGuess} revealed={steps.moved || digits !== "2728"} />
          </>
        }
        footer={<PromptPanel label="Working" code={`For ${fmt(BigInt(digits))}: ${line}.\n${verdict}\nCheck (exact): ${digits} mod 11 = ${exact}`} highlights={at >= 4 ? [verdict] : []} />}
      >
        <div className="qa" key={`${digits}-${replay.key}`}>
          <QBar>
            <p>Position numbers count from the right</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>Here the leftover for 11 is (odd-place sum) − (even-place sum), because the place values sit just above or just below multiples of 11.</SameIdea>
          <Digits digits={digits} look="alt" />
          <div className="qa-box" data-proof="why">
            <p className="qa-box-label">Why alternate? Each place value is a multiple of 11, plus or minus 1</p>
            <div className="qa-chips" role="list" aria-label="Place values next to multiples of 11">
              {places.map((pl) => (
                <span key={pl.pos} role="listitem" className={`qa-chip ${pl.plus ? "is-main" : "is-alt"}`}>
                  {pl.text}
                </span>
              ))}
            </div>
            <p className="qa-mono qdv-wrap">
              {fmt(BigInt(digits))} = (multiple of 11) {places.map((pl) => `${pl.plus ? "+" : "−"} ${pl.digit}`).join(" ")} = (multiple of 11) {signed(BigInt(e.diff))}. Only that leftover decides.
            </p>
          </div>
          <div className="qa-two">
            <div className={`qa-box is-main${at === 1 ? " is-look" : ""}`} data-proof="odd">
              <p className="qa-box-label">Odd positions</p>
              {at >= 1 ? <QChips label="Odd-position digits" items={e.odd.map((d, i) => ({ text: d, tone: "main", key: i }))} /> : <p className="qa-note">…</p>}
              {at >= 1 ? <p className="qa-big">sum <b>{e.so}</b></p> : null}
            </div>
            <div className={`qa-box is-alt${at === 2 ? " is-look" : ""}`} data-proof="even">
              <p className="qa-box-label">Even positions</p>
              {at >= 2 ? <QChips label="Even-position digits" items={e.even.map((d, i) => ({ text: d, tone: "alt", key: i }))} /> : <p className="qa-note">…</p>}
              {at >= 2 ? <p className="qa-big">sum <b>{e.se}</b></p> : null}
            </div>
          </div>
          {at >= 3 ? (
            <QResult state={at >= 4 ? (e.ok ? "ok" : "bad") : "wait"} proof="diff">
              {e.so} − {e.se} = <b>{diffText}</b>
              {at >= 4 ? (e.ok ? " → divisible by 11 ✓" : " → not divisible by 11 ✗") : ""}
            </QResult>
          ) : (
            <QResult state="wait">difference = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Apply the rule for 11" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qdiv"
        conceptId="q-dv-eleven"
        revealed={steps.moved || digits !== "2728"}
        items={[
          { kind: "choice", prompt: "For 2,728, which digits are in the odd positions (from the right)?", options: ["8 and 7", "2 and 2", "2 and 7"], answer: 0, explain: "Position 1 is 8 and position 3 is 7.", hint: "Teal digits are the odd positions.", proof: '[data-proof="odd"]' },
          { kind: "choice", prompt: "5,12,632: odd sum 9, even sum 10. Divisible by 11?", options: ["No, the difference is −1", "Yes"], answer: 0, explain: "−1 is not 0 or a multiple of 11.", hint: "Try the 5,12,632 chip.", proof: '[data-proof="diff"]' },
          { kind: "choice", context: "Test for 11: add the digits in the odd places (counting from the right), add the digits in the even places, and find the difference of the two sums.", prompt: "A difference of 0 means the number is…", options: ["divisible by 11", "not divisible by 11"], answer: 0, explain: "0 counts: the rule says the difference must be 0 or a multiple of 11. For 347347, both sums are 14, so the difference is 0 and it is divisible by 11.", hint: "Read the rule in the caption.", proof: '[data-proof="diff"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Missing digits: 6x82y */

export function MissingDigitsDemo() {
  const [x, setX] = useState(7);
  const [y, setY] = useState(4);
  const [guess, setGuess] = useState<number | null>(null);
  const steps = useStepPlayer(6, "last", 1000);
  const at = steps.index;
  const num = `6${x}82${y}`;
  const last2 = 20 + y;
  const sum = 16 + x + y;
  const by4 = last2 % 4 === 0;
  const by9 = sum % 9 === 0;
  const sols: [number, number][] = [];
  for (const yy of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) for (const xx of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) if (BigInt(`6${xx}82${yy}`) % 36n === 0n) sols.push([xx, yy]);
  const ys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => (20 + v) % 4 === 0);
  const captions = [
    `Step 1: by 4, the last two digits 2y must be 20, 24 or 28, so y = ${ys.join(", ")}.`,
    "Step 2: by 9, the digit sum 16 + x + y must be 18 or 27, so x + y = 2 or 11.",
    "Step 3: y = 0 → x = 2 (x = 11 is not a digit). Number: 62820.",
    "Step 4: y = 4 → x + 4 = 11 gives x = 7. Number: 67824.",
    "Step 5: y = 8 → x + 8 = 11 gives x = 3. Number: 63828.",
    `Step 6: all three pass both rules: (x, y) = ${sols.map(([a, b]) => `(${a}, ${b})`).join(", ")}.`,
  ];

  return (
    <>
      <DemoFrame
        title="Missing digits: 6x82y by 4 and 9"
        caption="Pick digits for x and y. The 4-rule (last two digits) and the 9-rule (digit sum) turn green or red live. Find all lists every pair that passes both."
        controls={
          <>
            <DigitPicker label="x" value={x} options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} onPick={setX} />
            <DigitPicker label="y" value={y} options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} onPick={setY} />
            <button type="button" className="button button-primary ai-run" onClick={() => steps.go(5)}>
              Find all
            </button>
            <PredictHint spec={{ question: "If y = 4, which x makes 6x824 divisible by 9?", options: ["7", "4", "2"], answer: 0, explain: "16 + x + 4 = 27 gives x = 7." }} guess={guess} onGuess={setGuess} revealed={x !== 7 || y !== 4 || steps.moved} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Divisible by 4: the last two digits 2y must be 20, 24 or 28, so y = 0, 4 or 8.\nDivisible by 9: digit sum = 6 + x + 8 + 2 + y = 16 + x + y, which must be 18 or 27. So x + y = 2 or 11.\nNow: x = ${x}, y = ${y} → ${num}: last two digits ${last2} (${by4 ? "multiple of 4" : "not a multiple of 4"}), digit sum ${sum} (${by9 ? "multiple of 9" : "not a multiple of 9"}).`} highlights={[by4 && by9 ? `${num}` : ""]} />}
      >
        <div className="qa">
          <SameIdea>
            Here we make the leftovers 0. For 4 the leftover is the last two digits ({last2} now); for 9 it is the digit sum (16 + {x} + {y} = {sum} now).
          </SameIdea>
          <div className="qa-digits" aria-label={`The number ${num}`} data-proof="number">
            {num.split("").map((ch, i) => (
              <span key={`${i}-${ch}`} className={`qa-digit ${i === 1 || i === 4 ? "is-look" : ""}`}>
                <b>{ch}</b>
                <small>{i === 1 ? "x" : i === 4 ? "y" : " "}</small>
              </span>
            ))}
          </div>
          <div className="qa-two">
            <div className={`qa-box ${by4 ? "is-ok" : "is-bad"}`} data-proof="rule4">
              <p className="qa-box-label">By 4: last two digits</p>
              <p className="qa-big">
                {last2} ÷ 4 {by4 ? <>= {last2 / 4} <span className="qa-yes">✓</span></> : <>r {last2 % 4} <span className="qa-no">✗</span></>}
              </p>
            </div>
            <div className={`qa-box ${by9 ? "is-ok" : "is-bad"}`} data-proof="rule9">
              <p className="qa-box-label">By 9: digit sum</p>
              <p className="qa-big">
                16 + {x} + {y} = {sum} {by9 ? <span className="qa-yes">✓</span> : <span className="qa-no">✗ (r {sum % 9})</span>}
              </p>
            </div>
          </div>
          {at >= 2 ? (
            <div className="qa-box" data-proof="all">
              <p className="qa-box-label">Pairs found so far (tap one to try it)</p>
              <div className="try-chips">
                {sols.slice(0, Math.min(at - 1, sols.length)).map(([a, b]) => (
                  <button key={`${a}${b}`} type="button" className={a === x && b === y ? "try-chip is-on" : "try-chip"} onClick={() => { setX(a); setY(b); }}>
                    (x, y) = ({a}, {b}) → 6{a}82{b}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {by4 && by9 ? <QResult>{num} is divisible by <b>4 and 9</b></QResult> : <QResult state="bad">{num} fails {!by4 && !by9 ? "both rules" : !by4 ? "the 4-rule" : "the 9-rule"}</QResult>}
          <StepPlayer steps={steps} caption={captions[at]} label="Find all the pairs" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qdiv"
        conceptId="q-dv-missing"
        revealed={x !== 7 || y !== 4 || steps.moved}
        items={[
          { kind: "choice", context: "6x82y is a 5-digit number, where x and y are single digits (0 to 9). It must be divisible by both 4 and 9.", prompt: "For 6x82y to be divisible by 4, y can be…", options: ["0, 4 or 8", "any even digit", "4 only"], answer: 0, explain: "2y must be 20, 24 or 28.", hint: "Try y = 2: is 22 a multiple of 4?", proof: '[data-proof="rule4"]' },
          { kind: "choice", context: "6x82y is a 5-digit number, where x and y are single digits (0 to 9). It must be divisible by both 4 and 9.", prompt: "The digit sum 16 + x + y must be…", options: ["18 or 27", "9 or 18", "any multiple of 3"], answer: 0, explain: "For 9, the digit sum 6 + x + 8 + 2 + y = 16 + x + y must be a multiple of 9. x + y is at most 18, so 16 + x + y is between 16 and 34: only 18 and 27 are multiples of 9.", hint: "Which multiples of 9 lie between 16 and 34?", proof: '[data-proof="rule9"]' },
          { kind: "choice", context: "6x82y is a 5-digit number, where x and y are single digits (0 to 9). It must be divisible by both 4 and 9.", prompt: "Which is NOT a valid pair (x, y)?", options: ["(5, 6)", "(2, 0)", "(3, 8)"], answer: 0, explain: "26 is not a multiple of 4. The pairs are (2, 0), (7, 4) and (3, 8).", hint: "Press Find all.", proof: '[data-proof="all"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. abcabc = abc × 1001 */

export function AbcabcDemo() {
  const [abc, setAbc] = useState("347");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const steps = useStepPlayer(5, "last", 1000);
  const at = steps.index;
  const a = Number(abc);
  const big = BigInt(abc + abc);
  const q = [7n, 11n, 13n].map((d) => ({ d, q: big / d, r: big % d }));
  const captions = [
    `Step 1: write ${abc} twice: ${abc}${abc}.`,
    `Step 2: ${abc}${abc} = ${abc} × 1000 + ${abc}.`,
    `Step 3: that is ${abc} × 1001.`,
    "Step 4: 1001 = 7 × 143 = 7 × 11 × 13.",
    `Step 5: so ${abc}${abc} ÷ 7 = ${q[0].q}, ÷ 11 = ${q[1].q} and ÷ 13 = ${q[2].q}, all exact.`,
  ];

  return (
    <>
      <DemoFrame
        title="abcabc = abc × 1001"
        caption="Type any 3 digits. The six-digit number abcabc is built, shown as abc × 1001, and 1001 splits into 7 × 11 × 13, so every such number divides exactly by 7, 11 and 13."
        controls={
          <>
            <TryOwn label="Your three digits (abc)" value={abc} onValue={(v) => { setAbc(v.trim()); replay.replay(); }} check={(t) => (/^\d{3}$/.test(t.trim()) && t.trim()[0] !== "0" ? null : "Type exactly 3 digits, not starting with 0, like 347.")} maxLength={3} inputMode="numeric" examples={[{ value: "347" }, { value: "632" }, { value: "416" }]} />
            <PredictHint spec={{ question: "347347 = 347 × ?", options: ["1001", "1000", "11"], answer: 0, explain: "347 × 1000 + 347 = 347 × 1001." }} guess={guess} onGuess={setGuess} revealed={steps.moved || abc !== "347"} />
          </>
        }
        footer={<PromptPanel label="Working" code={`1001 = 7 × 143 = 7 × 11 × 13.\nA number abcabc = abc × 1000 + abc = abc × 1001.\n${abc}${abc} = ${abc} × 1001 = ${abc} × 7 × 11 × 13.\nSo ${abc}${abc} ÷ 7 = ${q[0].q}, ${abc}${abc} ÷ 11 = ${q[1].q}, and ${abc}${abc} ÷ 13 = ${q[2].q}.`} highlights={at >= 4 ? [`= ${abc} × 7 × 11 × 13`] : []} />}
      >
        <div className="qa" key={`${abc}-${replay.key}`}>
          <QBar>
            <p>Build the number</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            Here there is no leftover at all: {abc}
            {abc} = {abc} × 1001 exactly, so it is divisible by every factor of 1001.
          </SameIdea>
          <p className="qd-abc" aria-label={`${abc}${abc}`}>
            <span className="qd-half">{abc}</span>
            <span className="qd-half is-copy">{abc}</span>
          </p>
          {at >= 1 ? <p className="qa-big qd-line">= {abc} × 1000 + {abc}</p> : null}
          {at >= 2 ? <p className="qa-big qd-line" data-proof="times1001">= {abc} × <b>1001</b></p> : null}
          {at >= 3 ? (
            <div className="qd-tree" data-proof="tree">
              <span className="qa-chip is-look">1001</span>
              <span className="qd-arrow">=</span>
              <span className="qa-chip is-main">7</span>
              <span className="qd-arrow">×</span>
              <span className="qa-chip is-alt">11</span>
              <span className="qd-arrow">×</span>
              <span className="qa-chip is-alt2">13</span>
            </div>
          ) : null}
          {at >= 4 ? (
            <div className="qa-table-wrap" data-proof="quotients">
              <table className="qa-table">
                <tbody>
                  {q.map((r) => (
                    <tr key={String(r.d)}>
                      <td>{abc}{abc} ÷ {String(r.d)}</td>
                      <td className="is-main">= {String(r.q)}</td>
                      <td className="is-ok">{r.r === 0n ? "exact ✓" : `r ${r.r}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {at >= 4 ? <QResult>{abc}{abc} = {a} × 7 × 11 × 13 → divisible by <b>7, 11 and 13</b></QResult> : <QResult state="wait">divisible by … ?</QResult>}
          <StepPlayer steps={steps} caption={captions[at]} label="Show why abcabc divides by 7, 11 and 13" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qdiv"
        conceptId="q-dv-1001"
        revealed={steps.moved || abc !== "347"}
        items={[
          { kind: "choice", prompt: "abcabc = abc × 1000 + abc = abc × …", options: ["1001", "1000", "2000"], answer: 0, explain: "1000 + 1 = 1001.", hint: "Add the two parts: 1000 lots of abc plus 1 more.", proof: '[data-proof="times1001"]' },
          { kind: "choice", prompt: "1001 = 7 × 11 × …", options: ["13", "17", "9"], answer: 0, explain: "1001 = 7 × 143 = 7 × 11 × 13.", hint: "143 = 11 × ?", proof: '[data-proof="tree"]' },
          { kind: "choice", prompt: "347347 ÷ 13 = ?", options: ["26719", "31577", "49621"], answer: 0, explain: "347347 ÷ 7 = 49621, ÷ 11 = 31577, ÷ 13 = 26719.", hint: "Read the table of quotients.", proof: '[data-proof="quotients"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Least number to add or subtract */

export function AddSubtractDemo() {
  const [n, setN] = useState(7894);
  const [d, setD] = useState(9);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const steps = useStepPlayer(4, "last", 1000);
  const at = steps.index;
  const ds = String(n).split("").map(Number);
  const S = ds.reduce((a, b) => a + b, 0);
  const r = S % d;
  const below = n - r;
  const above = r === 0 ? n : n + (d - r);
  const dsum = (v: number) => String(v).split("").reduce((a, b) => a + Number(b), 0);
  const lines = [
    `Digit sum = ${ds.join(" + ")} = ${S}.`,
    `${S} ÷ ${d} leaves remainder ${r}, so ${fmt(n)} leaves remainder ${r} when divided by ${d}.`,
    r === 0 ? `It is already divisible by ${d}: subtract 0.` : `To subtract: remove the remainder, ${r}, giving ${fmt(below)} (digit sum ${dsum(below)}).`,
    r === 0 ? "Add 0." : `To add: ${d} − ${r} = ${d - r}, giving ${fmt(above)} (digit sum ${dsum(above)}).`,
  ];
  const lo = below - Math.max(2, Math.round(d / 3));
  const hi = above + Math.max(2, Math.round(d / 3));

  return (
    <>
      <DemoFrame
        title={`Least number to add or subtract: ${fmt(n)}`}
        caption={`${fmt(n)} = ${fmt(n - S)} + ${S}: the first part is surely a multiple of ${d}, so the leftover ${S} (the digit sum) gives the remainder. The number line shows the nearest multiples of ${d} below and above: subtract the remainder to go down, add ${d} − remainder to go up.`}
        controls={
          <>
            <TryOwn label="Your number" value={String(n)} onValue={(v) => { setN(toInt(v)); replay.replay(); }} check={(t) => { const c = t.replace(/,/g, "").trim(); return /^\d{2,9}$/.test(c) ? null : "Type a whole number with 2 to 9 digits, like 7,894."; }} maxLength={11} inputMode="numeric" examples={[{ value: "7894", label: "7,894" }, { value: "73416", label: "73,416" }, { value: "2728", label: "2,728" }]} />
            <DigitPicker label="Divide by (digit-sum rules)" value={d} options={[3, 9]} onPick={(v) => { setD(v); replay.replay(); }} />
            <PredictHint spec={{ question: "7,894 leaves remainder 1 when divided by 9. The least number to add is…", options: ["8", "1", "9"], answer: 0, explain: "9 − 1 = 8, giving 7,902." }} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== 7894} />
          </>
        }
        footer={<PromptPanel label="Working" code={[...lines, r === 0 ? `Final answer: ${fmt(n)} is already divisible by ${d}.` : `Final answer: add ${d - r} (to get ${fmt(above)}) or subtract ${r} (to get ${fmt(below)}).`, `Check (exact): ${n} mod ${d} = ${n % d}`].join("\n")} highlights={at >= 3 ? ["Final answer"] : []} />}
      >
        <div className="qa" key={`${n}-${d}-${replay.key}`}>
          <QBar>
            <p>Digit sum and remainder</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <SameIdea>
            {r === 0
              ? `Here the leftover is already 0: ${fmt(n)} = ${fmt(n - S)} + ${S}, and ${S} is a multiple of ${d}.`
              : `Here the leftover is not 0: the digit sum ${S} leaves ${r}. Take the ${r} away, or add ${d - r} more to fill up to the next multiple of ${d}.`}
          </SameIdea>
          <Digits digits={String(n)} look="all" />
          <p className="qa-big" data-proof="sum">
            {ds.join(" + ")} = {S}
            {at >= 1 ? <> → r <b>{r}</b></> : null}
          </p>
          {at >= 1 ? (
            <p className="qa-row qa-mono qd-line" aria-label={`${n} = ${n - S} + ${S}`}>
              <span className="qa-chip">{fmt(n)}</span>=<span className="qa-chip is-faint">{fmt(n - S)}</span>+<span className="qa-chip is-look">{S}</span>
              <span className="qa-note">faint part is a multiple of {d} (each place value is 99…9 + 1), so {fmt(n)} leaves the same remainder as {S}</span>
            </p>
          ) : null}
          <div className="qa-box" data-proof="line">
            <p className="qa-box-label">Nearest multiples of {d}</p>
            <QLine
              min={lo}
              max={hi}
              label={`${n} between ${below} and ${above}`}
              marks={[
                ...(at >= 2 ? [{ value: below, tone: "ok" as const, label: `${fmt(below)}` }] : []),
                ...(at >= 3 && above !== below ? [{ value: above, tone: "ok" as const, label: `${fmt(above)}` }] : []),
                { value: n, tone: "look" as const, label: fmt(n), above: true },
              ]}
            />
            <div className="qa-row">
              {at >= 2 ? <span className="qa-chip is-bad">subtract {r}</span> : null}
              {at >= 3 ? <span className="qa-chip is-ok">add {r === 0 ? 0 : d - r}</span> : null}
            </div>
          </div>
          {at >= 3 ? (
            <QResult proof="answer">
              add <b>{r === 0 ? 0 : d - r}</b> → {fmt(above)} · subtract <b>{r}</b> → {fmt(below)}
            </QResult>
          ) : (
            <QResult state="wait">add ? · subtract ?</QResult>
          )}
          <StepPlayer steps={steps} caption={`Step ${at + 1}: ${lines[at]}`} label="Find what to add or subtract" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qdiv"
        conceptId="q-dv-least"
        revealed={steps.moved || n !== 7894}
        items={[
          { kind: "choice", prompt: "Digit sum of 7,894?", options: ["28", "27", "19"], answer: 0, explain: "7 + 8 + 9 + 4 = 28.", hint: "Add the four digits.", proof: '[data-proof="sum"]' },
          { kind: "choice", prompt: "28 ÷ 9 leaves remainder 1. The least number to subtract from 7,894 is…", options: ["1", "8", "9"], answer: 0, explain: "Remove the remainder: 7,893 (digit sum 27).", hint: "Look at the multiple of 9 just below 7,894 on the line.", proof: '[data-proof="line"]' },
          { kind: "choice", prompt: "The least number to add to 7,894 is…", options: ["8", "1", "2"], answer: 0, explain: "9 − 1 = 8, giving 7,902 (digit sum 18).", hint: "How far is the next multiple of 9 above?", proof: '[data-proof="line"]' },
        ]}
      />
    </>
  );
}
