import { useMemo, useState } from "react";
import { CodeBlock } from "../components/CodeBlock";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";

function bitsOf(value: number, width = 8) {
  return value.toString(2).padStart(width, "0");
}

function wrapAdd(left: number, right: number) {
  const sum = left + right;
  return ((sum & 255) + (sum >> 8)) & 255;
}

export function ParityDemo() {
  const [data, setData] = useState([1, 0, 1, 0, 1, 1, 1]);
  const ones = data.reduce((sum, bit) => sum + bit, 0);
  const evenBit = ones % 2;
  const oddBit = evenBit === 0 ? 1 : 0;
  const flip = (index: number) => setData((current) => current.map((bit, i) => (i === index ? 1 - bit : bit)));
  return (
    <DemoFrame
      title="Flip a data bit and both parity bits change"
      caption="1010111 has five 1s, so even parity adds 1 and odd parity adds 0. An even number of flips leaves both parity bits as they were."
      controls={
        <Readout>{`${ones} ${ones === 1 ? "one" : "ones"} · ${ones % 2 === 0 ? "even" : "odd"} count`}</Readout>
      }
      footer={<CodeBlock code={`even ${data.join("")}${evenBit}\nodd  ${data.join("")}${oddBit}`} label="Codewords" />}
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: 12 }}>
        {data.map((bit, index) => (
          <button key={index} type="button" className="chip" onClick={() => flip(index)} aria-pressed={bit === 1}>
            {bit}
          </button>
        ))}
        <span className="chip">even +{evenBit}</span>
        <span className="chip">odd +{oddBit}</span>
      </div>
    </DemoFrame>
  );
}

export function ChecksumDemo() {
  const [block, setBlock] = useState(0b10110011);
  const original = 0b10110011;
  const other = 0b01100101;
  const wrapped = wrapAdd(original, other);
  const checksum = (~wrapped) & 255;
  const receiver = wrapAdd(wrapAdd(block, other), checksum);
  const flip = (index: number) => setBlock((current) => current ^ (1 << (7 - index)));
  const digits = bitsOf(block).split("");
  return (
    <DemoFrame
      title="Wrap the carry, then complement"
      caption="With the paper's blocks the checksum is 11100110 and the receiver gets 11111111. Flip a bit in the first block and the receiver no longer gets all 1s."
      footer={
        <CodeBlock
          code={`${bitsOf(block)} + ${bitsOf(other)}\nwrap-around sum ${bitsOf(wrapped)}\nchecksum ${bitsOf(checksum)}\nreceiver ${bitsOf(receiver)}`}
          label="Working"
        />
      }
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: 12 }}>
        {digits.map((bit, index) => (
          <button key={index} type="button" className="chip" onClick={() => flip(index)}>
            {bit}
          </button>
        ))}
        <span className="chip">+ {bitsOf(other)}</span>
      </div>
      <p className="stage-label" style={{ padding: "0 12px 12px" }}>
        {receiver === 255 ? "Receiver has all 1s, so the data is accepted." : "Receiver does not have all 1s."}
      </p>
    </DemoFrame>
  );
}

export function McConditionalDemo() {
  const [given, setGiven] = useState<"football" | "cricket">("football");
  const kept = given === "football" ? 20 : 30;
  const probability = given === "football" ? "12/20 = 0.6" : "12/30 = 0.4";
  return (
    <DemoFrame
      title="The condition changes the denominator"
      caption="12 students play both. Given football, those 12 are out of 20. Given cricket, they are out of 30."
      controls={
        <Segmented
          label="Condition"
          value={given}
          onChange={setGiven}
          options={[
            { value: "football", label: "Given football" },
            { value: "cricket", label: "Given cricket" },
          ]}
        />
      }
      footer={<CodeBlock code={`P(A | B) = P(A ∩ B) / P(B)\nP = ${probability}`} label="Working" />}
    >
      <div style={{ padding: 12 }}>
        <p className="formula">{probability}</p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {Array.from({ length: kept }, (_, index) => (
            <span
              key={index}
              className="chip"
              style={{ background: index < 12 ? "#0f6e6a" : "#e7eef2", color: index < 12 ? "#fff" : "#1c2430" }}
            >
              {index < 12 ? "both" : "only"}
            </span>
          ))}
        </div>
        <p className="stage-label">12 of the {kept} students in the condition also play the other game.</p>
      </div>
    </DemoFrame>
  );
}

const paths = [
  { name: "Disease path", product: "0.95 × 0.01", value: 0.0095 },
  { name: "No-disease path", product: "0.10 × 0.99", value: 0.099 },
];

export function MarginalDemo() {
  const [show, setShow] = useState<"paths" | "sum">("paths");
  return (
    <DemoFrame
      title="A positive test has two paths"
      caption="P(B | A) = 0.95 and P(B | A') = 0.10 are given. P(B) adds the two products."
      controls={
        <Segmented
          label="Step"
          value={show}
          onChange={setShow}
          options={[
            { value: "paths", label: "Two paths" },
            { value: "sum", label: "P(B)" },
          ]}
        />
      }
      footer={<CodeBlock code={"P(B) = (0.95 × 0.01) + (0.10 × 0.99)\n= 0.0095 + 0.0990 = 0.1085"} label="Working" />}
    >
      <div style={{ display: "grid", gap: 8, padding: 12 }}>
        {paths.map((path) => (
          <p key={path.name} className="logic-light is-on" style={{ margin: 0 }}>
            {path.name}: {path.product} = {path.value.toFixed(4)}
          </p>
        ))}
        {show === "sum" ? <p className="formula">P(B) = 0.1085</p> : null}
      </div>
    </DemoFrame>
  );
}

export function BayesDemo() {
  const [step, setStep] = useState<"pb" | "post">("pb");
  return (
    <DemoFrame
      title="Divide the disease path by P(B)"
      caption="P(disease | positive) = 0.0095 / 0.1085 = 0.0876, about 8.76%."
      controls={
        <Segmented
          label="Step"
          value={step}
          onChange={setStep}
          options={[
            { value: "pb", label: "Find P(B)" },
            { value: "post", label: "Divide" },
          ]}
        />
      }
      footer={<CodeBlock code={"P(B) = 0.1085\n0.0095 / 0.1085 = 0.0876 ≈ 8.76%"} label="Working" />}
    >
      <div style={{ padding: 12 }}>
        <p className="formula">{step === "pb" ? "P(B) = 0.0095 + 0.0990 = 0.1085" : "0.0095 / 0.1085 = 0.0876 ≈ 8.76%"}</p>
        <div style={{ height: 18, background: "#e7eef2", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ width: step === "pb" ? "100%" : "8.76%", height: "100%", background: "#0f6e6a" }} />
        </div>
        <p className="stage-label">{step === "pb" ? "Everyone who tests positive." : "About 8.76% of those positive tests are true disease."}</p>
      </div>
    </DemoFrame>
  );
}

const dieFaces = [1, 2, 3, 4, 5, 6];

export function ExpectedDemo() {
  const [faces, setFaces] = useState(6);
  const used = dieFaces.slice(0, faces);
  const total = used.reduce((sum, face) => sum + face, 0);
  const value = (Math.round((total / 6) * 1000) / 1000).toString();
  return (
    <DemoFrame
      title="Add face × 1/6"
      caption="Each face of a fair die has probability 1/6. With all six faces, E(X) = 21/6 = 3.5."
      controls={<Slider label="Faces included" value={faces} min={1} max={6} onChange={setFaces} />}
      footer={<CodeBlock code={`${used.join(" + ")} all over 6\n= ${total}/6 = ${value}`} label="Working" />}
    >
      <div style={{ display: "grid", gap: 8, padding: 12 }}>
        {dieFaces.map((face) => (
          <p key={face} className={face <= faces ? "logic-light is-on" : "logic-light"} style={{ margin: 0 }}>
            {face} × 1/6 = {face}/6
          </p>
        ))}
        <p className="formula">E(X) so far = {total}/6 = {value}</p>
      </div>
    </DemoFrame>
  );
}

export function ReflectDemo() {
  const [step, setStep] = useState<"start" | "x" | "both">("start");
  const point = step === "start" ? [3, -5] : step === "x" ? [3, 5] : [-3, 5];
  return (
    <DemoFrame
      title="Negate y, then negate x"
      caption="R_x then R_y is the matrix [−1, 0 ; 0, −1]. The point (3, −5) ends at (−3, 5)."
      controls={
        <Segmented
          label="Step"
          value={step}
          onChange={setStep}
          options={[
            { value: "start", label: "(3, −5)" },
            { value: "x", label: "After R_x" },
            { value: "both", label: "After R_y" },
          ]}
        />
      }
      footer={<CodeBlock code={"R_y × R_x = [−1, 0 ; 0, −1]\n(3, −5) → (−3, 5)"} label="Working" />}
    >
      <PointPlane x={point[0]} y={point[1]} />
    </DemoFrame>
  );
}

function PointPlane({ x, y }: { x: number; y: number }) {
  const px = 90 + x * 12;
  const py = 70 - y * 12;
  return (
    <svg viewBox="0 0 180 140" width="100%" height="140" role="img" aria-label={`Point (${x}, ${y})`}>
      <line x1="90" y1="8" x2="90" y2="132" stroke="#aab7c2" />
      <line x1="8" y1="70" x2="172" y2="70" stroke="#aab7c2" />
      <circle cx={px} cy={py} r="6" fill="#0f6e6a" />
      <text x={px + 8} y={py - 8} fontSize="12" fill="#1c2430">
        ({x}, {y})
      </text>
    </svg>
  );
}

const square = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

export function ShearDemo() {
  const [on, setOn] = useState(false);
  const corners = square.map(([x, y]) => (on ? [x + 2 * y, y] : [x, y]));
  const toX = (x: number) => 24 + x * 36;
  const toY = (y: number) => 110 - y * 48;
  const points = corners.map(([x, y]) => `${toX(x)},${toY(y)}`).join(" ");
  return (
    <DemoFrame
      title="Slide the top edge, keep the bottom fixed"
      caption="(x, y) goes to (x + 2y, y). The square becomes a parallelogram and the determinant stays 1."
      controls={
        <Segmented
          label="Shape"
          value={on ? "shear" : "square"}
          onChange={(value) => setOn(value === "shear")}
          options={[
            { value: "square", label: "Unit square" },
            { value: "shear", label: "After shear" },
          ]}
        />
      }
      footer={<CodeBlock code={corners.map(([x, y]) => `(${x}, ${y})`).join("  ")} label="Corners" />}
    >
      <svg viewBox="0 0 180 130" width="100%" height="130" role="img" aria-label="Unit square and its shear">
        <polygon points={points} fill="#e5f4f2" stroke="#0f6e6a" strokeWidth="2" />
      </svg>
    </DemoFrame>
  );
}

const undirected = [
  [0, 1, 0, 1],
  [1, 0, 1, 0],
  [0, 1, 0, 1],
  [1, 0, 1, 0],
];
const labels = ["P", "Q", "R", "S"];

export function UndirectedDemo() {
  const [row, setRow] = useState(0);
  const degree = undirected[row].reduce((sum, bit) => sum + bit, 0);
  return (
    <DemoFrame
      title="The degree is the row sum"
      caption="Select a vertex. Its row sums to 2, and the matrix is symmetric."
      controls={
        <Segmented label="Vertex" value={labels[row]} onChange={(value) => setRow(labels.indexOf(value))} options={labels.map((value) => ({ value, label: value }))} />
      }
      footer={<CodeBlock code={`degree(${labels[row]}) = ${degree}`} label="Working" />}
    >
      <Matrix rows={undirected} heads={labels} active={row} />
    </DemoFrame>
  );
}

const directed = [
  [0, 1, 1, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 1],
  [1, 1, 0, 0],
];

export function DirectedDemo() {
  const [cell, setCell] = useState<[number, number]>([0, 1]);
  const value = directed[cell[0]][cell[1]];
  const mirror = directed[cell[1]][cell[0]];
  return (
    <DemoFrame
      title="A directed edge need not come back"
      caption="Rows are from, columns are to. A[1][2] = 1 but A[2][1] = 0, so the matrix is not symmetric."
      footer={<CodeBlock code={`A[${cell[0] + 1}][${cell[1] + 1}] = ${value}\nA[${cell[1] + 1}][${cell[0] + 1}] = ${mirror}`} label="Working" />}
    >
      <Matrix
        rows={directed}
        heads={["1", "2", "3", "4"]}
        active={cell[0]}
        pick={cell}
        onPick={(r, c) => setCell([r, c])}
      />
    </DemoFrame>
  );
}

function Matrix({
  rows,
  heads,
  active,
  pick,
  onPick,
}: {
  rows: number[][];
  heads: string[];
  active: number;
  pick?: [number, number];
  onPick?: (row: number, column: number) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${heads.length + 1}, 36px)`, gap: 4, padding: 12 }}>
      <span />
      {heads.map((head) => (
        <b key={head}>{head}</b>
      ))}
      {rows.map((row, r) => (
        <span key={heads[r]} style={{ display: "contents" }}>
          <b>{heads[r]}</b>
          {row.map((bit, c) => {
            const chosen = pick ? pick[0] === r && pick[1] === c : r === active;
            return (
              <button key={c} type="button" className="chip" style={{ outline: chosen ? "2px solid #0f6e6a" : undefined }} onClick={() => onPick?.(r, c)}>
                {bit}
              </button>
            );
          })}
        </span>
      ))}
    </div>
  );
}

export function MeansDemo() {
  const means = [
    { name: "AM", value: 12.5 },
    { name: "GM", value: 10 },
    { name: "HM", value: 8 },
  ];
  return (
    <DemoFrame
      title="12.5 is at least 10, which is at least 8"
      caption="For 5 and 20 the inequality is strict, because the two numbers are not equal."
      footer={<CodeBlock code={"AM = 12.5\nGM = 10\nHM = 8\n12.5 ≥ 10 ≥ 8"} label="Working" />}
    >
      <div style={{ display: "flex", gap: 16, alignItems: "end", padding: 12, height: 140 }}>
        {means.map((mean) => (
          <div key={mean.name} style={{ textAlign: "center" }}>
            <div style={{ width: 48, height: mean.value * 6, background: "#0f6e6a" }} />
            <p className="stage-label">
              {mean.name}
              <br />
              {mean.value}
            </p>
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function HpDemo() {
  return (
    <DemoFrame
      title="The reciprocals share a common difference"
      caption="H = 4. Then 1/4 − 1/3 and 1/6 − 1/4 are both −1/12, so 3, 4, 6 is a 3-term HP."
      footer={<CodeBlock code={"H = 36 / 9 = 4\n1/3, 1/4, 1/6 differ by −1/12"} label="Working" />}
    >
      <div style={{ display: "flex", gap: 12, padding: 12 }}>
        {[
          ["3", "1/3"],
          ["4", "1/4"],
          ["6", "1/6"],
        ].map(([term, reciprocal]) => (
          <div key={term} className="chip">
            {term}
            <br />
            {reciprocal}
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

const agpTerms = [1, 9, 45, 189];

export function AgpSumDemo() {
  const [count, setCount] = useState(4);
  const shown = agpTerms.slice(0, count);
  const sum = shown.reduce((total, term) => total + term, 0);
  return (
    <DemoFrame
      title="Add the terms, or multiply by 3 and subtract"
      caption="Both methods give 244. The middle coefficients collapse to the difference d = 2."
      controls={
        <Segmented
          label="Terms added"
          value={String(count)}
          onChange={(value) => setCount(Number(value))}
          options={[1, 2, 3, 4].map((value) => ({ value: String(value), label: String(value) }))}
        />
      }
      footer={<CodeBlock code={"S = 1 + 9 + 45 + 189 = 244\n−2S = −488"} label="Working" />}
    >
      <p className="formula" style={{ margin: 12 }}>
        {shown.join(" + ")} = {sum}
      </p>
    </DemoFrame>
  );
}

const ratios = [
  { id: "0.9", label: "r = 0.9", abs: 0.9, converges: true },
  { id: "1", label: "r = 1", abs: 1, converges: false },
  { id: "-1/2", label: "r = −1/2", abs: 0.5, converges: true },
  { id: "5/4", label: "r = 5/4", abs: 1.25, converges: false },
];

export function AgpConvDemo() {
  const [id, setId] = useState("0.9");
  const ratio = ratios.find((item) => item.id === id) ?? ratios[0];
  return (
    <DemoFrame
      title="Compare |r| with 1"
      caption="The infinite AGP converges when |r| < 1 and diverges when |r| is not less than 1."
      controls={<Segmented label="Ratio" value={id} onChange={setId} options={ratios.map((item) => ({ value: item.id, label: item.label }))} />}
      footer={<CodeBlock code={`${ratio.label}: |r| = ${ratio.abs} ${ratio.converges ? "< 1, converges" : "is not < 1, diverges"}`} label="Working" />}
    >
      <p className={ratio.converges ? "logic-light is-on" : "logic-light"} style={{ margin: 12 }}>
        {ratio.converges ? "Converges" : "Diverges"}
      </p>
    </DemoFrame>
  );
}

export function ThreeSetDemo() {
  const [step, setStep] = useState<"add" | "sub" | "back">("add");
  const value = step === "add" ? 105 : step === "sub" ? 75 : 79;
  const line = step === "add" ? "40 + 35 + 30 = 105" : step === "sub" ? "105 − 12 − 10 − 8 = 75" : "75 + 4 = 79";
  return (
    <DemoFrame
      title="Add, subtract the pairs, add the triple back"
      caption="n(A ∪ B ∪ C) = 79."
      controls={
        <Segmented
          label="Step"
          value={step}
          onChange={setStep}
          options={[
            { value: "add", label: "Add" },
            { value: "sub", label: "Subtract pairs" },
            { value: "back", label: "Add triple" },
          ]}
        />
      }
      footer={<CodeBlock code={"40 + 35 + 30 − 12 − 10 − 8 + 4 = 79"} label="Working" />}
    >
      <p className="formula" style={{ margin: 12 }}>
        {line} · now {value}
      </p>
    </DemoFrame>
  );
}

export function ClubsDemo() {
  const [part, setPart] = useState<"union" | "both" | "one">("union");
  const text = part === "union" ? "n(C ∪ R) = 60 − 12 = 48" : part === "both" ? "n(C ∩ R) = 35 + 30 − 48 = 17" : "C only 18 + R only 13 = 31";
  return (
    <DemoFrame
      title="From neither club to exactly one club"
      caption="12 students are in neither, so 48 are in at least one. 17 are in both, and 31 are in exactly one."
      controls={
        <Segmented
          label="Quantity"
          value={part}
          onChange={setPart}
          options={[
            { value: "union", label: "Union" },
            { value: "both", label: "Both" },
            { value: "one", label: "Exactly one" },
          ]}
        />
      }
      footer={<CodeBlock code={"48 in the union\n17 in both\n31 in exactly one"} label="Working" />}
    >
      <p className="formula" style={{ margin: 12 }}>
        {text}
      </p>
    </DemoFrame>
  );
}

export function CartDemo() {
  const [side, setSide] = useState<"ab" | "ba">("ab");
  const pairs = side === "ab" ? ["(1, p)", "(1, q)", "(2, p)", "(2, q)", "(3, p)", "(3, q)"] : ["(p, 1)", "(p, 2)", "(p, 3)", "(q, 1)", "(q, 2)", "(q, 3)"];
  return (
    <DemoFrame
      title="Same size, no shared pair"
      caption="(1, p) is only in A × B. (p, 1) is only in B × A."
      controls={
        <Segmented
          label="Product"
          value={side}
          onChange={setSide}
          options={[
            { value: "ab", label: "A × B" },
            { value: "ba", label: "B × A" },
          ]}
        />
      }
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: 12 }}>
        {pairs.map((pair) => (
          <span key={pair} className="chip">
            {pair}
          </span>
        ))}
      </div>
    </DemoFrame>
  );
}

export function RelDemo() {
  const [extra, setExtra] = useState(false);
  return (
    <DemoFrame
      title="An off-diagonal pair contradicts both properties"
      caption="The largest relation that is both symmetric and antisymmetric is the full diagonal. Any subset of the diagonal also works."
      controls={
        <Segmented
          label="Pairs"
          value={extra ? "off" : "diag"}
          onChange={(value) => setExtra(value === "off")}
          options={[
            { value: "diag", label: "Diagonal only" },
            { value: "off", label: "Try (1, 2)" },
          ]}
        />
      }
      footer={<CodeBlock code={"R = {(1,1), (2,2), (3,3)}"} label="Largest R" />}
    >
      <p className="formula" style={{ margin: 12 }}>
        {extra
          ? "Symmetry forces (2, 1) as well, then antisymmetry forces 1 = 2. That is a contradiction."
          : "(1, 1), (2, 2), (3, 3)"}
      </p>
    </DemoFrame>
  );
}

export function BijDemo() {
  const [used, setUsed] = useState(0);
  const left = 3 - used;
  const total = useMemo(() => [3, 2, 1].slice(0, used).reduce((product, n) => product * n, 1), [used]);
  return (
    <DemoFrame
      title="Each new input has one fewer output left"
      caption="Three distinct outputs fill {a, b, c}, so the function is surjective as well. The count is 3 × 2 × 1 = 6."
      controls={
        <Segmented
          label="Inputs assigned"
          value={String(used)}
          onChange={(value) => setUsed(Number(value))}
          options={[0, 1, 2, 3].map((value) => ({ value: String(value), label: String(value) }))}
        />
      }
      footer={<CodeBlock code={"3 × 2 × 1 = 6"} label="Count" />}
    >
      <p className="formula" style={{ margin: 12 }}>
        {used === 0 ? "No outputs chosen yet." : `${left} output${left === 1 ? "" : "s"} still unused. Running product ${total}.`}
        {used === 3 ? " Every codomain element is hit." : ""}
      </p>
    </DemoFrame>
  );
}

const arrows = [
  ["1", "a"],
  ["2", "b"],
  ["3", "c"],
  ["4", "b"],
  ["5", "a"],
];

export function MapDemo() {
  const [focus, setFocus] = useState("a");
  const hits = arrows.filter(([, out]) => out === focus).map(([input]) => input);
  return (
    <DemoFrame
      title="Five inputs, three outputs"
      caption="The range is {a, b, c}, so g is surjective. a and b are each hit twice, so g is not injective. No function from 5 elements to 3 can be bijective."
      controls={
        <Segmented
          label="Output"
          value={focus}
          onChange={setFocus}
          options={[
            { value: "a", label: "a" },
            { value: "b", label: "b" },
            { value: "c", label: "c" },
          ]}
        />
      }
    >
      <div style={{ display: "grid", gap: 6, padding: 12 }}>
        {arrows.map(([input, output]) => (
          <p key={input} className={output === focus ? "logic-light is-on" : "logic-light"} style={{ margin: 0 }}>
            {input} → {output}
          </p>
        ))}
        <p className="stage-label">
          {focus} is hit by {hits.join(" and ")}.
        </p>
      </div>
    </DemoFrame>
  );
}

function cayley(size: number, op: (a: number, b: number) => number) {
  return Array.from({ length: size }, (_, a) => Array.from({ length: size }, (_, b) => op(a, b)));
}

export function MulDemo() {
  const table = cayley(4, (a, b) => (a * b) % 4);
  const [cell, setCell] = useState<[number, number]>([1, 2]);
  return (
    <CayleyFrame
      title="Row 1 copies the headers, so 1 is the identity"
      caption="Every entry stays in {0, 1, 2, 3}, and the table is symmetric, so the operation is closed and commutative."
      table={table}
      cell={cell}
      onPick={setCell}
      note={`${cell[0]} * ${cell[1]} = (${cell[0]} × ${cell[1]}) mod 4 = ${table[cell[0]][cell[1]]}`}
    />
  );
}

export function AddDemo() {
  const table = cayley(5, (a, b) => (a + b) % 5);
  const [cell, setCell] = useState<[number, number]>([2, 3]);
  return (
    <CayleyFrame
      title="2 * 3 lands on the identity 0"
      caption="The table is closed and symmetric. Row 0 copies the headers, so the identity is 0, and the inverse of 2 is 3."
      table={table}
      cell={cell}
      onPick={setCell}
      note={`${cell[0]} * ${cell[1]} = (${cell[0]} + ${cell[1]}) mod 5 = ${table[cell[0]][cell[1]]}`}
    />
  );
}

function CayleyFrame({
  title,
  caption,
  table,
  cell,
  onPick,
  note,
}: {
  title: string;
  caption: string;
  table: number[][];
  cell: [number, number];
  onPick: (cell: [number, number]) => void;
  note: string;
}) {
  const heads = table.map((_, index) => String(index));
  return (
    <DemoFrame title={title} caption={caption} footer={<CodeBlock code={note} label="Cell" />}>
      <Matrix rows={table} heads={heads} active={cell[0]} pick={cell} onPick={(row, column) => onPick([row, column])} />
    </DemoFrame>
  );
}
