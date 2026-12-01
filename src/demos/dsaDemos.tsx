import { useEffect, useState } from "react";
import { BoardCheck } from "../components/Board";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { Stepper } from "../components/Stepper";
import { useRounds } from "../components/useRounds";

const KEYS = [1234, 5678, 91011];

export function HashTableDemo() {
  const [slot, setSlot] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return (
    <DemoFrame caption="Click the slot you would search first for a key whose hash is 3.">
      <div className="hash-row">
        {Array.from({ length: 8 }, (_, index) => (
          <button
            key={index}
            type="button"
            className={slot === index ? "hash-slot is-hit" : "hash-slot"}
            onClick={() => {
              setSlot(index);
              setChecked(false);
            }}
          >
            <small>{index}</small>
            {slot === index ? "47" : "·"}
          </button>
        ))}
      </div>
      <BoardCheck
        ready={slot != null}
        checked={checked}
        correct={slot === 3}
        onCheck={() => setChecked(true)}
        onReset={() => {
          setSlot(null);
          setChecked(false);
        }}
        success="Search starts at slot 3, not at the start of the array."
        hint="h(47) = 3. Put the key in that slot."
      />
    </DemoFrame>
  );
}

const DROPS = [
  { key: 1234, slot: 12 },
  { key: 5678, slot: 10 },
  { key: 91011, slot: 11 },
  { key: 1234, slot: 4 },
];

export function HashDivisionDemo() {
  const [m, setM] = useState(10);
  const [key, setKey] = useState(5678);
  const round = useRounds(DROPS.length);
  const slot = key % m;
  const drop = DROPS[round.index];

  useEffect(() => {
    if (key === drop.key && slot === drop.slot) round.hit();
  }, [key, slot, drop, round]);

  return (
    <DemoFrame
      caption="Change the key or the table size. The chip slides to k mod m, and the line underneath changes with it."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Segmented
            label="Table size"
            value={String(m)}
            options={[
              { value: "13", label: "m = 13" },
              { value: "10", label: "m = 10" },
            ]}
            onChange={(value) => setM(Number(value))}
          />
          <Segmented
            label="Key"
            value={String(key)}
            options={KEYS.map((item) => ({ value: String(item), label: String(item) }))}
            onChange={(value) => setKey(Number(value))}
          />
          <p className="panel-note">
            {round.scored
              ? round.last
                ? "All four landings match the paper."
                : "That landing matches. The next drop uses another key."
              : `Drop ${round.index + 1}: move ${drop.key} onto slot ${drop.slot}.`}
          </p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next drop
            </button>
          ) : null}
        </>
      }
      footer={
        <Readout>
          {key} mod {m} = {slot}
        </Readout>
      }
    >
      <div className="hash-scroller">
      <div className="hash-track" style={{ ["--slot" as string]: slot }}>
        {Array.from({ length: m }, (_, index) => (
          <div key={index} className={index === slot ? "hash-slot is-hit" : "hash-slot"}>
            <small>{index}</small>
          </div>
        ))}
        <span className="hash-token">{key}</span>
      </div>
      </div>
    </DemoFrame>
  );
}

export function HashMidSquareDemo() {
  const [which, setWhich] = useState<47 | 89>(47);
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const square = which === 47 ? "2209" : "7921";
  const answer = which === 47 ? "20" : "92";
  const choices = which === 47 ? ["22", "20", "09"] : ["79", "92", "21"];
  return (
    <DemoFrame
      caption="Square the key, then click the middle two digits."
      controls={
        <Segmented
          label="Key"
          value={String(which)}
          options={[
            { value: "47", label: "47" },
            { value: "89", label: "89" },
          ]}
          onChange={(value) => {
            setWhich(Number(value) as 47 | 89);
            setPicked(null);
            setChecked(false);
          }}
        />
      }
    >
      <p>
        {which}² = {square}
      </p>
      <div className="stepper-bar">
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className={picked === choice ? "button button-primary" : "button"}
            onClick={() => {
              setPicked(choice);
              setChecked(false);
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      <BoardCheck
        ready={picked != null}
        checked={checked}
        correct={picked === answer}
        onCheck={() => setChecked(true)}
        onReset={() => {
          setPicked(null);
          setChecked(false);
        }}
        success={`The middle digits are ${answer}.`}
        hint="Read the middle two digits, not the ends."
      />
    </DemoFrame>
  );
}

export function HashMultiplyDemo() {
  const rows = [
    { key: 200, product: "123.6", frac: "0.6", slot: 9 },
    { key: 57, product: "35.226", frac: "0.226", slot: 3 },
  ];
  return (
    <DemoFrame caption="Keep the fractional part of k × 0.618, then multiply by m = 16.">
      <Stepper labels={rows.map((row) => `k = ${row.key}`)}>
        {(index) => {
          const row = rows[index];
          return (
            <p>
              {row.key} × 0.618 = {row.product}. Fractional part {row.frac}. Slot <strong>{row.slot}</strong>.
            </p>
          );
        }}
      </Stepper>
    </DemoFrame>
  );
}

export function HashCollisionDemo() {
  const [mode, setMode] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  return (
    <DemoFrame caption="12 and 25 both want slot 12. Choose how the second key moves.">
      <div className="stepper-bar">
        <button
          type="button"
          className={mode === "chain" ? "button button-primary" : "button"}
          onClick={() => {
            setMode("chain");
            setChecked(false);
          }}
        >
          Chain
        </button>
        <button
          type="button"
          className={mode === "probe" ? "button button-primary" : "button"}
          onClick={() => {
            setMode("probe");
            setChecked(false);
          }}
        >
          Probe
        </button>
      </div>
      <div className="hash-row">
        <div className="hash-slot is-hit">
          <small>12</small>
          {mode === "chain" ? "12 → 25" : "12"}
        </div>
        {mode === "probe" ? (
          <div className="hash-slot is-hit">
            <small>0</small>
            25
          </div>
        ) : null}
      </div>
      <BoardCheck
        ready={mode != null}
        checked={checked}
        correct={mode != null}
        onCheck={() => setChecked(true)}
        onReset={() => {
          setMode(null);
          setChecked(false);
        }}
        success={mode === "chain" ? "Both keys stay on slot 12, in a list." : "25 walks to the next empty slot. The table wraps from 12 to 0."}
        hint="Choose chain or probe."
      />
    </DemoFrame>
  );
}

const ARR = [3, -1, 4, 2, -5, 6];
const PREFIX = [3, 2, 6, 8, 3, 9];

const RANGES = [
  { left: 2, right: 4, name: "the paper’s query, index 2 to 4" },
  { left: 0, right: 5, name: "the whole array" },
  { left: 4, right: 4, name: "only the −5" },
];

export function PrefixSumDemo() {
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(0);
  const round = useRounds(RANGES.length);
  const start = Math.min(left, right);
  const end = Math.max(left, right);
  const sum = PREFIX[end] - (start === 0 ? 0 : PREFIX[start - 1]);
  const goal = RANGES[round.index];

  useEffect(() => {
    if (start === goal.left && end === goal.right) round.hit();
  }, [start, end, goal, round]);

  return (
    <DemoFrame
      caption="Drag the ends of the range. The highlighted bars are the slice, and the subtraction updates as the ends move."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Slider label="Start index" value={left} min={0} max={5} onChange={setLeft} />
          <Slider label="End index" value={right} min={0} max={5} onChange={setRight} />
          <p className="panel-note">
            {round.scored ? (round.last ? "Three ranges cleared." : "That range matches.") : `Make the range ${goal.name}.`}
          </p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next range
            </button>
          ) : null}
        </>
      }
      footer={
        <Readout>
          prefix[{end}] − {start === 0 ? "0" : `prefix[${start - 1}]`} = {sum}
        </Readout>
      }
    >
      <div className="bar-row">
        {ARR.map((value, index) => (
          <div key={index} className={index >= start && index <= end ? "bar is-on" : "bar"} style={{ height: `${Math.abs(value) * 14 + 16}px` }}>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function PrefixLongestDemo() {
  const labels = [
    "Fix a start and extend a running sum.",
    "Prefix 3 at index 1 already equals k. Length 2.",
    "Prefix 9 minus 6, seen at index 2, gives length 3.",
    "Longest length is 3. Indices 3 to 5 are 1 + 1 + 1.",
  ];
  return (
    <DemoFrame caption="Step the trace. The map keeps the first index of each prefix.">
      <Stepper labels={labels}>{(index) => <p>{labels[index]}</p>}</Stepper>
    </DemoFrame>
  );
}

const TWO = [6, 3, 8, 11, 2];
const PAIRS: [number, number][] = [
  [2, 4],
  [0, 1],
  [1, 3],
];

function pairFor(target: number) {
  const seen = new Map<number, number>();
  for (let index = 0; index < TWO.length; index += 1) {
    const need = target - TWO[index];
    const at = seen.get(need);
    if (at != null) return [at, index] as [number, number];
    seen.set(TWO[index], index);
  }
  return null;
}

export function TwoSumDemo() {
  const [target, setTarget] = useState(12);
  const [scan, setScan] = useState(0);
  const round = useRounds(PAIRS.length);
  const found = pairFor(target);
  const goal = PAIRS[round.index];
  const revealed = found != null && scan >= found[1];

  useEffect(() => {
    setScan(0);
    const id = window.setInterval(() => {
      setScan((value) => (value >= TWO.length - 1 ? value : value + 1));
    }, 380);
    return () => window.clearInterval(id);
  }, [target]);

  useEffect(() => {
    if (revealed && found && found[0] === goal[0] && found[1] === goal[1]) round.hit();
  }, [revealed, found, goal, round]);

  return (
    <DemoFrame
      caption="Move the target. A pointer walks the list, the map fills, and the locked pair changes with the target."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Slider label="Target" value={target} min={9} max={14} onChange={setTarget} />
          <p className="panel-note">
            {round.scored
              ? round.last
                ? "Three pairs locked."
                : "That pair is locked."
              : `Lock the pair at indices (${goal[0]}, ${goal[1]}).`}
          </p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next pair
            </button>
          ) : null}
        </>
      }
      footer={
        <Readout>
          {revealed && found
            ? `Indices (${found[0]}, ${found[1]}). ${TWO[found[0]]} + ${TWO[found[1]]} = ${target}.`
            : found
              ? "The pointer is still walking. The complement is checked before the value is stored."
              : "No pair in this list for that target."}
        </Readout>
      }
    >
      <div className="stepper-bar">
        {TWO.map((value, index) => {
          const on = revealed && found != null && (index === found[0] || index === found[1]);
          return (
            <span key={value} className={on ? "button button-primary" : index === scan ? "button" : "button"}>
              {value}
              <small>{index === scan ? " ←" : ""}</small>
            </span>
          );
        })}
      </div>
    </DemoFrame>
  );
}

export function ListNodeDemo() {
  return (
    <DemoFrame caption="A new node points nowhere until it is linked. head is the only way into the list.">
      <div className="node-row">
        <div className="ll-node is-on">
          head
          <br />
          10 →
        </div>
        <div className="ll-node">null</div>
      </div>
    </DemoFrame>
  );
}

export function ListBuildDemo() {
  const nodes = ["10", "20", "30"];
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    if (!playing) return;
    if (at >= 3) {
      setPlaying(false);
      setPoints(10);
      return;
    }
    const id = window.setTimeout(() => setAt((value) => value + 1), 650);
    return () => window.clearTimeout(id);
  }, [playing, at]);

  return (
    <DemoFrame
      caption="Play the walk. The pointer moves one node at a time, and the count changes when it does."
      headAction={<span className="score-pill">{points} pts</span>}
      footer={<Readout>Count {Math.max(0, Math.min(at + 1, 3))}. {at >= 3 ? "NULL. One visit per node." : "Still walking."}</Readout>}
    >
      <div className="node-row">
        {nodes.map((value, index) => (
          <div key={value} className={at === index ? "ll-node is-on" : "ll-node"}>
            {value} →
          </div>
        ))}
        <div className={at >= 3 ? "ll-node is-on" : "ll-node"}>NULL</div>
      </div>
      <button
        type="button"
        className="button button-primary"
        disabled={playing}
        onClick={() => {
          setAt(-1);
          setPlaying(true);
        }}
      >
        {at >= 3 ? "Play again" : "Play"}
      </button>
    </DemoFrame>
  );
}

const DELETE_STEPS = ["Hold 7 in temp", "Move head to 14", "Free temp"];

export function ListDeleteDemo() {
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);
  return (
    <DemoFrame caption="Three clicks, in order. temp is the only handle on the node head is about to leave.">
      <div className="node-row">
        <button type="button" className={step === 0 ? "ll-node is-on" : "ll-node"} onClick={() => step === 0 && setStep(1)}>
          {step < 3 ? "7" : "freed"}
        </button>
        <button type="button" className={step >= 1 ? "ll-node is-on" : "ll-node"} onClick={() => step === 1 && setStep(2)}>
          14 → 21
        </button>
        <button type="button" className="button" onClick={() => step === 2 && setStep(3)}>
          Free temp
        </button>
      </div>
      <p>{DELETE_STEPS[Math.min(step, 2)]}</p>
      <BoardCheck
        ready={step === 3}
        checked={checked}
        correct={step === 3}
        onCheck={() => setChecked(true)}
        onReset={() => {
          setStep(0);
          setChecked(false);
        }}
        success="7 is freed. The list is 14 → 21. Without temp, that node leaks."
        hint="Hold 7, move head, then free temp."
      />
    </DemoFrame>
  );
}

export function ListCircularDemo() {
  const labels = ["Start at 11", "Walk to 22", "Stop on 33, the second last", "33 points at 11. 44 is freed."];
  const nodes = ["11", "22", "33", "44"];
  return (
    <DemoFrame caption="In a circle the last next is head. The walk stops one node before the last.">
      <Stepper labels={labels}>
        {(index) => (
          <div className="node-row">
            {nodes.map((value, node) => (
              <div key={value} className={node === Math.min(index, 2) ? "ll-node is-on" : "ll-node"}>
                {index === 3 && value === "44" ? "gone" : value}
              </div>
            ))}
          </div>
        )}
      </Stepper>
    </DemoFrame>
  );
}

export function ListIntersectionDemo() {
  const labels = ["A on 4, B on 5", "A on 1, B on 6", "A on 8, B on 1", "A falls off and restarts on B", "Both stand on 8"];
  return (
    <DemoFrame caption="When a pointer finishes its list, it continues on the other list. They meet at the shared node 8.">
      <Stepper labels={labels}>{(index) => <p>{labels[index]}</p>}</Stepper>
    </DemoFrame>
  );
}
