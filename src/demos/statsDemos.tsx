import { useEffect, useState } from "react";
import { DragCheck } from "../components/DragCheck";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { useRounds } from "../components/useRounds";

export function KindsDemo() {
  const items = [
    { text: "Class average 21.4", kind: "Descriptive" },
    { text: "About 68% of users prefer dark mode", kind: "Inferential" },
    { text: "Most sessions last 30–40 minutes", kind: "Descriptive" },
  ];
  return (
    <DemoFrame caption="A summary of the data in hand is descriptive. A claim beyond that sample is inferential.">
      <div className="pipe">
        {items.map((item) => (
          <p key={item.text} className="pipe-step">
            {item.kind}: {item.text}
          </p>
        ))}
      </div>
    </DemoFrame>
  );
}

export function ScalesDemo() {
  return (
    <DemoFrame caption="Drag each variable onto its scale, then submit. A ratio needs a true zero.">
      <DragCheck
        options={[
          { id: "pin", label: "PIN" },
          { id: "grade", label: "Grade A/B/C" },
          { id: "temp", label: "Temperature °C" },
          { id: "pay", label: "Salary" },
        ]}
        slots={[
          { id: "nominal", prompt: "Nominal", answerId: "pin" },
          { id: "ordinal", prompt: "Ordinal", answerId: "grade" },
          { id: "interval", prompt: "Interval", answerId: "temp" },
          { id: "ratio", prompt: "Ratio", answerId: "pay" },
        ]}
        answerNote="A PIN only names. A grade ranks. 20°C is not twice 10°C. ₹40,000 is twice ₹20,000."
      />
    </DemoFrame>
  );
}

export function ChartsDemo() {
  return (
    <DemoFrame caption="Same five counts. The bar chart may leave gaps and reorder. The histogram touches, on a continuous axis.">
      <div className="bar-row">
        {[8, 14, 20, 12, 6].map((value) => (
          <div key={value} className="bar" style={{ height: value * 4, marginRight: 8 }} />
        ))}
      </div>
      <div className="bar-row">
        {[8, 14, 20, 12, 6].map((value, index) => (
          <div key={index} className="bar is-on" style={{ height: value * 4, width: 28 }} />
        ))}
      </div>
    </DemoFrame>
  );
}

export function FrequencyDemo() {
  const rows = [
    [1, 8, "0.133", 8],
    [2, 14, "0.233", 22],
    [3, 20, "0.333", 42],
    [4, 12, "0.200", 54],
    [5, 6, "0.100", 60],
  ];
  return (
    <DemoFrame caption="N = 60. The third cumulative frequency, 42, is everyone in the first three classes.">
      {rows.map((row) => (
        <p key={row[0]} className={row[0] === 3 ? "pipe-step is-on" : "pipe-step"}>
          Class {row[0]}: f = {row[1]}, relative {row[2]}, cumulative {row[3]}
        </p>
      ))}
    </DemoFrame>
  );
}

const MEAN_GOALS = [16, 15];

export function CentreDemo() {
  const [added, setAdded] = useState(0);
  const round = useRounds(MEAN_GOALS.length);
  const mean = (120 + added) / 9;
  const goal = MEAN_GOALS[round.index];

  useEffect(() => {
    if (Math.abs(mean - goal) < 0.001) round.hit();
  }, [mean, goal, round]);

  return (
    <DemoFrame
      caption="Eight numbers total 120 and average 15. Drag the number you add. The pin and the mean move together."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Slider label="Number added" value={added} min={0} max={40} onChange={setAdded} />
          <p className="panel-note">
            {round.scored ? (round.last ? "Both means found." : "That mean matches.") : `Make the mean read ${goal}.`}
          </p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next mean
            </button>
          ) : null}
        </>
      }
      footer={
        <Readout>
          (120 + {added}) / 9 = {Number.isInteger(mean) ? mean : mean.toFixed(2)}
        </Readout>
      }
    >
      <div className="mean-line" aria-hidden="true">
        <span className="mean-pin" style={{ left: `${((mean - 13) / 5) * 100}%` }} />
      </div>
      <p className="pipe-step">The pin travels with the mean, from 13 toward 18. Adding 24 lifts it to 16.</p>
    </DemoFrame>
  );
}

export function SpreadDemo() {
  const [mode, setMode] = useState("pop");
  const values = [2, 4, 4, 4, 5, 5, 7, 9];
  const scaled = mode === "scale";
  return (
    <DemoFrame
      caption="Mean 5. Squared deviations sum to 32. Switch the rule and the bars and the result both change."
      controls={
        <Segmented
          label="Rule"
          value={mode}
          options={[
            { value: "pop", label: "Divide by 8" },
            { value: "sample", label: "Divide by 7" },
            { value: "scale", label: "y = 3x + 2" },
          ]}
          onChange={setMode}
        />
      }
      footer={
        <Readout>
          {mode === "pop" && "σ² = 32/8 = 4. σ = 2."}
          {mode === "sample" && "s² = 32/7 ≈ 4.57. s ≈ 2.14."}
          {mode === "scale" && "Mean 50 and SD 4 become 152 and 12. The +2 does not change the spread."}
        </Readout>
      }
    >
      <div className="bar-row">
        {values.map((value, index) => (
          <div key={index} className="bar is-on" style={{ height: `${Math.abs(value - 5) * (scaled ? 16 : 8) + 12}px` }} />
        ))}
      </div>
    </DemoFrame>
  );
}

const BOX_STOPS = [13, 22];

function boxRegion(value: number) {
  if (value < 10) return "lower whisker";
  if (value === 10) return "Q1";
  if (value < 13) return "inside the box, below the median";
  if (value === 13) return "the median";
  if (value < 22) return "inside the box, above the median";
  if (value === 22) return "Q3";
  return "upper whisker";
}

export function BoxDemo() {
  const [value, setValue] = useState(5);
  const round = useRounds(BOX_STOPS.length);
  const spot = ((value - 5) / 35) * 100;

  useEffect(() => {
    if (value === BOX_STOPS[round.index]) round.hit();
  }, [value, round]);

  return (
    <DemoFrame
      caption="Drag the marker along 5, 10, 13, 22, 40. The name of the region changes as it moves. The median is nearer Q1, so the upper whisker is the long one."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Slider label="Marker" value={value} min={5} max={40} onChange={setValue} />
          <p className="panel-note">
            {round.scored
              ? round.last
                ? "Median and Q3 both found."
                : "That point matches."
              : `Park the marker on ${BOX_STOPS[round.index] === 13 ? "the median, 13" : "Q3, 22"}.`}
          </p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next point
            </button>
          ) : null}
        </>
      }
      footer={<Readout>The marker is on {boxRegion(value)}. IQR = 22 − 10 = 12.</Readout>}
    >
      <div className="plot" aria-hidden="true">
        <span className="plot-box" style={{ left: "14.3%", width: "34.3%" }} />
        <span className="plot-med" style={{ left: "22.9%" }} />
        <span className="plot-pin" style={{ left: `${spot}%` }} />
      </div>
      <p className="pipe-step">5 — 10 — 13 — 22 — 40. Right skew. The mean would sit above the median.</p>
    </DemoFrame>
  );
}

function dieKey(a: number, b: number) {
  return `${a}-${b}`;
}

function dieHit(mode: string, a: number, b: number) {
  if (mode === "seven") return a + b === 7;
  if (mode === "ten") return a + b >= 10;
  return a === 6 || b === 6;
}

export function EventsDemo() {
  return (
    <DemoFrame caption="Four outcomes. Three of them have at least one head.">
      <p className="pipe-step is-on">HH · HT · TH · TT. P(at least one head) = 3/4. Compound.</p>
      <p>Exclusive events cannot share an outcome. Independent events multiply. Both cannot hold when each probability is positive.</p>
    </DemoFrame>
  );
}

export function DiceDemo() {
  const [mode, setMode] = useState("seven");
  const [call, setCall] = useState<number | null>(null);
  const [lit, setLit] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [paid, setPaid] = useState<string[]>([]);
  const cells: { key: string; a: number; b: number }[] = [];
  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) cells.push({ key: dieKey(a, b), a, b });
  }
  const wanted = cells.filter((cell) => dieHit(mode, cell.a, cell.b));

  useEffect(() => {
    if (!playing) return;
    if (lit >= wanted.length) {
      setPlaying(false);
      if (call === wanted.length) setPaid((items) => (items.includes(mode) ? items : [...items, mode]));
      return;
    }
    const id = window.setTimeout(() => setLit((value) => value + 1), 90);
    return () => window.clearTimeout(id);
  }, [playing, lit, wanted.length, call, mode]);

  const shown = new Set(wanted.slice(0, lit).map((cell) => cell.key));
  return (
    <DemoFrame
      caption="Call how many cells light, then play. Changing the event changes the count, and the cells fill in as the count climbs."
      headAction={<span className="score-pill">{paid.length * 10} pts</span>}
      controls={
        <>
          <Segmented
            label="Event"
            value={mode}
            options={[
              { value: "seven", label: "Sum 7" },
              { value: "ten", label: "Sum ≥ 10" },
              { value: "six", label: "A 6" },
            ]}
            onChange={(value) => {
              setMode(value);
              setCall(null);
              setLit(0);
              setPlaying(false);
            }}
          />
          <div className="stepper-bar">
            {[6, 11, 25].map((count) => (
              <button key={count} type="button" className={call === count ? "button button-primary" : "button"} onClick={() => setCall(count)}>
                {count}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="button button-primary"
            disabled={call == null || playing}
            onClick={() => {
              setLit(0);
              setPlaying(true);
            }}
          >
            Play
          </button>
        </>
      }
      footer={
        <Readout>
          {lit === 0 && !playing
            ? "36 outcomes. Call the count before the cells move."
            : `${Math.min(lit, wanted.length)} / 36. ${mode === "six" ? "The complement, no 6 at all, is 25." : "That is 1/6."}`}
        </Readout>
      }
    >
      <div className="dice-grid">
        {cells.map((cell) => (
          <span key={cell.key} className={shown.has(cell.key) ? "dice-cell is-on" : "dice-cell"}>
            {cell.a + cell.b}
          </span>
        ))}
      </div>
    </DemoFrame>
  );
}

export function CardsDemo() {
  return (
    <DemoFrame caption="Four kings, thirteen hearts, one king of hearts.">
      <p className="pipe-step is-on">4/52 + 13/52 − 1/52 = 16/52 = 4/13. Neither: 36/52 = 9/13.</p>
    </DemoFrame>
  );
}

export function ConditionalDemo() {
  return (
    <DemoFrame caption="60 students. The overlap is the 15 who like both.">
      <div className="venn">
        <p>Tea only 20</p>
        <p>Coffee only 15</p>
      </div>
      <p>Both 15. Neither 10. P(coffee | tea) = 3/7. Not independent.</p>
    </DemoFrame>
  );
}

export function TotalDemo() {
  return (
    <DemoFrame caption="Each machine contributes its share of the output times its defect rate.">
      <p className="pipe-step">0.30 × 0.02 + 0.45 × 0.03 + 0.25 × 0.04 = 0.0295</p>
      <p>The three shares add to 100%, and no item comes from two machines.</p>
    </DemoFrame>
  );
}

export function CountDemo() {
  const [step, setStep] = useState(1);
  const filled = [5, 4, 3, 2].slice(0, step);
  return (
    <DemoFrame caption="Each next letter has one fewer choice. A committee of 3 from 8 is 56, because order does not matter.">
      <p className="pipe-step is-on">{filled.join(" × ") || "…"} = {filled.reduce((product, value) => product * value, 1)}</p>
      <button type="button" className="button button-primary" onClick={() => setStep((value) => (value === 4 ? 1 : value + 1))}>
        Next letter
      </button>
      <p>With repetition the code is 5⁴ = 625. ⁸C₃ = 56.</p>
    </DemoFrame>
  );
}
