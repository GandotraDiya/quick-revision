import { useMemo, useState, type CSSProperties } from "react";
import { TryOwn } from "./shared/TryOwn";
import { AlgoDemo, DzArray, DzModes, DzOps, DzResult, listCheck, numCheck, show, toNums, type Frame, type Tone } from "./daaKit";

/* ================================================================= 1. Prefix sums + range queries */

const PREFIX_CODE = "prefix[0] = arr[0]\nfor i = 1 to n-1:\n    prefix[i] = prefix[i-1] + arr[i]\nSum(l, r) = prefix[r] - (l > 0 ? prefix[l-1] : 0)";

type BuildState = { built: (number | null)[]; i: number; query: boolean };

function prefixFrames(arr: number[], l: number, r: number): Frame<BuildState>[] {
  const n = arr.length;
  const p: number[] = [];
  arr.forEach((value, i) => p.push(i === 0 ? value : p[i - 1] + value));
  const partial = (upto: number) => p.map((value, i) => (i <= upto ? value : null));
  const frames: Frame<BuildState>[] = [
    { line: 0, caption: `prefix[0] = arr[0] = ${arr[0]}.`, why: "prefix[i] means “the sum of arr[0] … arr[i]”. With only one element, that sum is the element itself.", vars: [["n", n], ["i", 0], ["prefix[i]", p[0]]], state: { built: partial(0), i: 0, query: false } },
  ];
  for (let i = 1; i < n; i++) {
    frames.push({
      line: [1, 2],
      caption: `i = ${i}: prefix[${i}] = prefix[${i - 1}] + arr[${i}] = ${p[i - 1]} + ${arr[i]} = ${p[i]}.`,
      why: `prefix[${i - 1}] already holds arr[0] + … + arr[${i - 1}], so we reuse it and add just one new element instead of adding ${i + 1} numbers again. That reuse is why building takes only n − 1 additions.`,
      vars: [["n", n], ["i", i], ["prefix[i]", p[i]]],
      state: { built: partial(i), i, query: false },
    });
  }
  const sum = p[r] - (l > 0 ? p[l - 1] : 0);
  frames.push({
    line: 3,
    caption: l > 0 ? `Sum(${l}, ${r}) = prefix[${r}] − prefix[${l - 1}] = ${p[r]} − ${p[l - 1]} = ${sum}: one subtraction, no loop.` : `l = 0, so Sum(0, ${r}) = prefix[${r}] = ${sum}.`,
    why:
      l > 0
        ? `prefix[${r}] is arr[0..${r}] and prefix[${l - 1}] is arr[0..${l - 1}]. Their difference removes the shared start arr[0..${l - 1}], leaving exactly arr[${l}..${r}].`
        : `The range starts at 0, so there is no earlier part to remove: prefix[${r}] is already the answer.`,
    vars: [["l", l], ["r", r], ["prefix[r]", p[r]], ["prefix[l-1]", l > 0 ? p[l - 1] : "–"], ["Sum", sum]],
    state: { built: p, i: -1, query: true },
  });
  return frames;
}

function RangePicker({ n, l, r, setL, setR }: { n: number; l: number; r: number; setL: (v: number) => void; setR: (v: number) => void }) {
  return (
    <div className="dz-sliders">
      <label className="dz-slider">
        <span>l</span>
        <input type="range" min={0} max={n - 1} value={l} onChange={(e) => { const v = Number(e.target.value); setL(v); if (v > r) setR(v); }} aria-label="Left index l" />
        <b>{l}</b>
      </label>
      <label className="dz-slider">
        <span>r</span>
        <input type="range" min={0} max={n - 1} value={r} onChange={(e) => { const v = Number(e.target.value); setR(v); if (v < l) setL(v); }} aria-label="Right index r" />
        <b>{r}</b>
      </label>
    </div>
  );
}

export function PrefixDemo() {
  const [arr, setArr] = useState([4, 2, 7, 1, 5, 3]);
  const n = arr.length;
  const [lRaw, setL] = useState(1);
  const [rRaw, setR] = useState(3);
  const l = Math.min(lRaw, n - 1);
  const r = Math.min(Math.max(rRaw, l), n - 1);
  const [asked, setAsked] = useState<[number, number][]>([[1, 3], [2, 5]]);
  const frames = useMemo(() => prefixFrames(arr, l, r), [arr, l, r]);
  const p = frames[frames.length - 1].state.built as number[];
  const loopOps = asked.reduce((total, [a, b]) => total + (Math.min(b, n - 1) - Math.min(a, n - 1) + 1), 0);
  const looped = arr.slice(l, r + 1);

  return (
    <AlgoDemo
      topicId="dprefix"
      conceptId="daa-p-prefix"
      title="Prefix sums: build once, answer any range"
      caption="The prefix row builds one cell at a time underneath the array. Then pick l and r: the range lights up and Sum(l, r) is one subtraction, prefix[r] − prefix[l−1]. The counter compares looping over each range with prefix sums."
      idea={{
        idea: "Do the adding once, up front. prefix[i] stores the total of everything from the start to i, so any range total can be read off instead of re-added.",
        correct: "A range l..r is “everything up to r” minus “everything before l”. The shared start cancels, so prefix[r] − prefix[l−1] is exactly arr[l] + … + arr[r].",
        cost: "Building is one pass, O(n). After that each query is one subtraction, O(1). Looping instead costs up to O(n) per query, so with q queries prefix sums turn O(n·q) into O(n + q).",
      }}
      code={PREFIX_CODE}
      frames={frames}
      runKey={arr.join()}
      isDefault={arr.join() === "4,2,7,1,5,3"}
      headline={`arr = ${show(arr)}`}
      render={(f) => (
        <>
          <DzArray
            name="arr"
            label={`Array ${show(arr)}`}
            values={arr}
            tones={arr.map((_, i): Tone | undefined => (f.state.query ? (i >= l && i <= r ? "main" : "faint") : i === f.state.i ? "look" : i < f.state.i ? "main" : undefined))}
            frame={f.state.query ? { from: l, to: r, tone: "main" } : undefined}
            pointers={f.state.query ? [] : [{ at: f.state.i, label: "i" }]}
          />
          <DzArray
            name="prefix"
            proof="prefix"
            label={`Prefix array ${show(f.state.built.map((v) => v ?? "?"))}`}
            values={f.state.built}
            tones={f.state.built.map((v, i): Tone | undefined => (f.state.query ? (i === r ? "alt" : i === l - 1 ? "alt2" : "faint") : v == null ? "faint" : i === f.state.i ? "look" : "ok"))}
            pointers={f.state.query ? [{ at: r, label: "prefix[r]", tone: "alt", below: true }, ...(l > 0 ? [{ at: l - 1, label: "prefix[l−1]", tone: "alt2" as const, below: true }] : [])] : []}
          />
          <div className="dz-box is-main" data-proof="query">
            <p className="dz-label">Range query · drag l and r</p>
            <RangePicker n={n} l={l} r={r} setL={setL} setR={setR} />
            <p className="dz-big">
              Sum({l}, {r}) = {l > 0 ? `${p[r]} − ${p[l - 1]}` : `prefix[${r}]`} = <b>{p[r] - (l > 0 ? p[l - 1] : 0)}</b>
            </p>
            <p className="dz-note-line">
              Check by looping: {looped.join(" + ")} = {looped.reduce((a, b) => a + b, 0)} ✔
            </p>
            <div className="dz-btns">
              <button type="button" className="dz-btn is-main" onClick={() => setAsked((list) => [...list, [l, r]])}>
                Ask Sum({l}, {r})
              </button>
              <button
                type="button"
                className="dz-btn"
                onClick={() =>
                  setAsked((list) => [
                    ...list,
                    ...Array.from({ length: 10 }, (_, k): [number, number] => {
                      const a = (k * 7 + list.length) % n;
                      const b = Math.min(n - 1, a + ((k * 3 + 2) % n));
                      return [a, b];
                    }),
                  ])
                }
              >
                + 10 queries
              </button>
              <button type="button" className="dz-btn" onClick={() => setAsked([])}>
                Clear
              </button>
            </div>
          </div>
          <DzOps
            title={`Queries asked: ${asked.length}`}
            items={[
              { label: "Loop per query", value: loopOps, tone: "bad", note: "adds every element of every range: O(n·q)" },
              { label: "Prefix sums", value: n + asked.length, tone: "ok", note: `${n} to build once + 1 per query: O(n + q)` },
            ]}
          />
        </>
      )}
      controls={
        <TryOwn
          label="Your array (up to 10 numbers, 0 to 50)"
          value={arr.join(", ")}
          onValue={(t) => setArr(toNums(t))}
          check={listCheck({ min: 0, max: 50, minLen: 2, maxLen: 10, sample: "4, 2, 7, 1, 5, 3" })}
          examples={[{ value: "4, 2, 7, 1, 5, 3" }, { value: "3, 1, 4, 2" }, { value: "5, 2, 6, 1" }]}
        />
      }
      predict={{ question: "prefix = [4, 6, 13, 14, 19, 22]. What is Sum(1, 3)?", context: "Sum(l, r) means arr[l] + arr[l+1] + … + arr[r]. Indexes start at 0.", options: ["14 − 4 = 10", "14 − 6 = 8", "13 − 4 = 9"], answer: 0, explain: "Sum(1, 3) = prefix[3] − prefix[0] = 14 − 4 = 10, and 2 + 7 + 1 = 10 ✔." }}
      challenges={[
        { kind: "choice", prompt: "For arr = [5, 2, 6, 1], the prefix sum array is…", options: ["[5, 7, 13, 14]", "[14, 9, 7, 1]", "[5, 2, 6, 1]"], answer: 0, explain: "5, 5 + 2 = 7, 7 + 6 = 13, 13 + 1 = 14. [14, 9, 7, 1] is the suffix sum array.", hint: "Try the 5, 2, 6, 1 chip and watch the prefix row.", proof: '[data-proof="prefix"]' },
        { kind: "choice", prompt: "On [4, 2, 7, 1, 5, 3], Sum(2, 5) is…", context: "Sum(l, r) means arr[l] + arr[l+1] + … + arr[r]. Indexes start at 0.", options: ["prefix[5] − prefix[1] = 22 − 6 = 16", "prefix[5] − prefix[2] = 22 − 13 = 9", "prefix[5] = 22"], answer: 0, explain: "Subtract the prefix just before l: prefix[l − 1] = prefix[1] = 6. 7 + 1 + 5 + 3 = 16 ✔.", hint: "Set l = 2 and r = 5.", proof: '[data-proof="query"]' },
        { kind: "choice", prompt: "Many queries on the same array. Which grows more slowly?", context: "n is the length of the array and q is the number of range-sum queries asked.", options: ["Prefix sums: O(n + q)", "Looping each range: O(n·q)"], answer: 0, explain: "Prefix sums cost n once and then 1 per query. Looping pays for the whole range every time.", hint: "Press + 10 queries a few times and watch the bars.", proof: '[data-proof="ops"]' },
      ]}
    />
  );
}

/* ================================================================= 2. Suffix sums */

const SUFFIX_CODE = "suffix[n-1] = arr[n-1]\nfor i = n-2 down to 0:\n    suffix[i] = suffix[i+1] + arr[i]\n\nSum(l, r) = suffix[l] - (r < n-1 ? suffix[r+1] : 0)";

function suffixFrames(arr: number[], l: number, r: number): Frame<BuildState>[] {
  const n = arr.length;
  const s: number[] = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) s[i] = i === n - 1 ? arr[i] : s[i + 1] + arr[i];
  const partial = (from: number) => s.map((value, i) => (i >= from ? value : null));
  const frames: Frame<BuildState>[] = [
    { line: 0, caption: `suffix[${n - 1}] = arr[${n - 1}] = ${arr[n - 1]}: start at the right end.`, why: `suffix[i] means “the sum from arr[i] to the end”. From the last index there is only one element left, so the sum is that element. We start at the right because every other cell depends on the cell to its right.`, vars: [["n", n], ["i", n - 1], ["suffix[i]", s[n - 1]]], state: { built: partial(n - 1), i: n - 1, query: false } },
  ];
  for (let i = n - 2; i >= 0; i--) {
    frames.push({
      line: [1, 2],
      caption: `i = ${i}: suffix[${i}] = suffix[${i + 1}] + arr[${i}] = ${s[i + 1]} + ${arr[i]} = ${s[i]}.`,
      why: `suffix[${i + 1}] already holds arr[${i + 1}] + … + arr[${n - 1}]. The sum from ${i} to the end is that same sum with arr[${i}] added in front, so one addition is enough.`,
      vars: [["n", n], ["i", i], ["suffix[i]", s[i]]],
      state: { built: partial(i), i, query: false },
    });
  }
  const sum = s[l] - (r < n - 1 ? s[r + 1] : 0);
  frames.push({
    line: 4,
    caption: r < n - 1 ? `Sum(${l}, ${r}) = suffix[${l}] − suffix[${r + 1}] = ${s[l]} − ${s[r + 1]} = ${sum}.` : `r = n − 1, so Sum(${l}, ${r}) = suffix[${l}] = ${sum}.`,
    why:
      r < n - 1
        ? `suffix[${l}] is arr[${l}..${n - 1}] and suffix[${r + 1}] is arr[${r + 1}..${n - 1}]. Their difference removes the shared tail arr[${r + 1}..${n - 1}], leaving exactly arr[${l}..${r}].`
        : `The range already runs to the last index, so there is no tail to remove: suffix[${l}] is the answer.`,
    vars: [["l", l], ["r", r], ["suffix[l]", s[l]], ["suffix[r+1]", r < n - 1 ? s[r + 1] : "–"], ["Sum", sum]],
    state: { built: s, i: -1, query: true },
  });
  return frames;
}

export function SuffixDemo() {
  const [arr, setArr] = useState([2, 4, 1, 3]);
  const n = arr.length;
  const [lRaw, setL] = useState(1);
  const [rRaw, setR] = useState(2);
  const l = Math.min(lRaw, n - 1);
  const r = Math.min(Math.max(rRaw, l), n - 1);
  const frames = useMemo(() => suffixFrames(arr, l, r), [arr, l, r]);
  const s = frames[frames.length - 1].state.built as number[];
  const looped = arr.slice(l, r + 1);

  return (
    <AlgoDemo
      topicId="dprefix"
      conceptId="daa-p-suffix"
      title="Suffix sums: the same idea, built from the right"
      caption="suffix[i] holds the sum from index i to the end. Watch it fill from right to left, each cell reusing the one on its right. Then pick l and r: Sum(l, r) = suffix[l] − suffix[r + 1], because the part after r cancels out."
      idea={{
        idea: "The mirror image of prefix sums. suffix[i] stores the total from i to the end, so each cell is the cell on its right plus one element.",
        correct: "A range l..r is “everything from l to the end” minus “everything after r”. The shared tail cancels, so suffix[l] − suffix[r + 1] is exactly arr[l] + … + arr[r].",
        cost: "One right-to-left pass with one addition per cell builds it in O(n) time and O(n) space. Each range query is then one subtraction, O(1).",
      }}
      code={SUFFIX_CODE}
      frames={frames}
      runKey={arr.join()}
      isDefault={arr.join() === "2,4,1,3"}
      headline={`arr = ${show(arr)}`}
      render={(f) => (
        <>
          <DzArray
            name="arr"
            label={`Array ${show(arr)}`}
            values={arr}
            tones={arr.map((_, i): Tone | undefined => (f.state.query ? (i >= l && i <= r ? "main" : "faint") : i === f.state.i ? "look" : i > f.state.i ? "main" : undefined))}
            frame={f.state.query ? { from: l, to: r, tone: "main" } : undefined}
            pointers={f.state.query ? [] : [{ at: f.state.i, label: "i" }]}
          />
          <DzArray
            name="suffix"
            proof="suffix"
            label={`Suffix array ${show(f.state.built.map((v) => v ?? "?"))}`}
            values={f.state.built}
            tones={f.state.built.map((v, i): Tone | undefined => (f.state.query ? (i === l ? "alt" : i === r + 1 ? "alt2" : "faint") : v == null ? "faint" : i === f.state.i ? "look" : "ok"))}
            pointers={f.state.query ? [{ at: l, label: "suffix[l]", tone: "alt", below: true }, ...(r < n - 1 ? [{ at: r + 1, label: "suffix[r+1]", tone: "alt2" as const, below: true }] : [])] : []}
          />
          <div className="dz-box is-main" data-proof="query">
            <p className="dz-label">Range query · drag l and r</p>
            <RangePicker n={n} l={l} r={r} setL={setL} setR={setR} />
            <p className="dz-big">
              Sum({l}, {r}) = {r < n - 1 ? `${s[l]} − ${s[r + 1]}` : `suffix[${l}]`} = <b>{s[l] - (r < n - 1 ? s[r + 1] : 0)}</b>
            </p>
            <p className="dz-note-line">
              Check by looping: {looped.join(" + ")} = {looped.reduce((a, b) => a + b, 0)} ✔
            </p>
          </div>
        </>
      )}
      controls={
        <TryOwn
          label="Your array (up to 10 numbers, 0 to 50)"
          value={arr.join(", ")}
          onValue={(t) => setArr(toNums(t))}
          check={listCheck({ min: 0, max: 50, minLen: 2, maxLen: 10, sample: "2, 4, 1, 3" })}
          examples={[{ value: "2, 4, 1, 3" }, { value: "5, 2, 6, 1" }, { value: "4, 2, 7, 1, 5, 3" }]}
        />
      }
      predict={{ question: "Which cell of suffix[] is filled first?", options: ["The last one, suffix[n−1]", "The first one, suffix[0]"], answer: 0, explain: "suffix[n−1] = arr[n−1]; the loop then runs i = n−2 down to 0." }}
      challenges={[
        { kind: "choice", prompt: "arr = [2, 4, 1, 3]. The suffix array is…", options: ["[10, 8, 4, 3]", "[2, 6, 7, 10]", "[3, 4, 8, 10]"], answer: 0, explain: "From the right: 3, 1 + 3 = 4, 4 + 4 = 8, 2 + 8 = 10.", hint: "Read the green row at the last step.", proof: '[data-proof="suffix"]' },
        { kind: "choice", prompt: "With suffix = [10, 8, 4, 3], Sum(1, 2) is…", context: "Sum(l, r) means arr[l] + arr[l+1] + … + arr[r]. Indexes start at 0.", options: ["suffix[1] − suffix[3] = 8 − 3 = 5", "suffix[1] − suffix[2] = 8 − 4 = 4", "suffix[0] − suffix[3] = 7"], answer: 0, explain: "Subtract the suffix just after r: suffix[r + 1] = suffix[3] = 3. 4 + 1 = 5 ✔.", hint: "Set l = 1 and r = 2.", proof: '[data-proof="query"]' },
        { kind: "choice", prompt: "For arr = [5, 2, 6, 1], which array is [14, 9, 7, 1]?", options: ["The suffix sum array", "The prefix sum array"], answer: 0, explain: "14 = 5 + 2 + 6 + 1, 9 = 2 + 6 + 1, 7 = 6 + 1, 1: sums from each index to the end.", hint: "Try the 5, 2, 6, 1 chip.", proof: '[data-proof="suffix"]' },
      ]}
    />
  );
}

/* ================================================================= 3. Equilibrium index (seesaw) */

const EQ_CODE = "total = sum of all elements; leftSum = 0\nfor i = 0 to n-1:\n    rightSum = total - leftSum - a[i]\n    if leftSum == rightSum: return i\n    leftSum = leftSum + a[i]\nreturn -1";

type EqState = { i: number; left: number; right: number | null; found: number | null; done: boolean };

function eqFrames(a: number[]): Frame<EqState>[] {
  const total = a.reduce((x, y) => x + y, 0);
  let left = 0;
  const frames: Frame<EqState>[] = [
    { line: 0, caption: `total = ${a.join(" + ")} = ${total}; leftSum = 0.`, why: "Knowing the total once means we never have to add up the right side. Before index 0 there is nothing on the left, so leftSum starts at 0.", vars: [["total", total], ["leftSum", 0], ["i", "–"], ["rightSum", "–"]], state: { i: -1, left: 0, right: null, found: null, done: false } },
  ];
  for (let i = 0; i < a.length; i++) {
    const right = total - left - a[i];
    frames.push({
      line: [1, 2],
      caption: `i = ${i}: rightSum = ${total} − ${left} − ${a[i]} = ${right}.`,
      why: `Every element is either left of i, at i, or right of i, so left + a[i] + right = total. Rearranged, right = total − left − a[i]: two subtractions instead of adding the ${a.length - i - 1} element${a.length - i - 1 === 1 ? "" : "s"} after i.`,
      vars: [["total", total], ["leftSum", left], ["i", i], ["rightSum", right]],
      state: { i, left, right, found: null, done: false },
    });
    if (left === right) {
      frames.push({
        line: 3,
        caption: `leftSum = rightSum = ${left}: the seesaw balances. Return ${i}.`,
        why: `This is exactly the definition of an equilibrium index. We return the first one found, because the scan goes from left to right.`,
        vars: [["total", total], ["leftSum", left], ["i", i], ["rightSum", right]],
        state: { i, left, right, found: i, done: true },
      });
      return frames;
    }
    const next = left + a[i];
    frames.push({
      line: [3, 4],
      caption: `${left} ≠ ${right}, not balanced, so leftSum = ${left} + ${a[i]} = ${next} and move on.`,
      why: `When the pivot moves to i + 1, a[${i}] moves onto the left side. Adding it keeps leftSum equal to “sum of everything before the pivot” with one addition, like a running prefix sum.`,
      vars: [["total", total], ["leftSum", next], ["i", i], ["rightSum", right]],
      state: { i, left, right, found: null, done: false },
    });
    left = next;
  }
  frames.push({ line: 5, caption: "No index balances, so return -1.", why: "Every index from 0 to n − 1 was tried as the pivot and none balanced, so no equilibrium index exists.", vars: [["total", total], ["leftSum", left], ["i", "–"], ["rightSum", "–"]], state: { i: -1, left, right: null, found: null, done: true } });
  return frames;
}

export function EquilibriumDemo() {
  const [a, setA] = useState([1, 3, 5, 2, 2]);
  const frames = useMemo(() => eqFrames(a), [a]);
  const n = a.length;

  return (
    <AlgoDemo
      topicId="dprefix"
      conceptId="daa-p-equil"
      title="Equilibrium index: a seesaw on each index"
      caption="The pivot moves index by index. The left pan holds leftSum, kept as a running total; the right pan is worked out as total − leftSum − a[i] instead of being re-added. When they are equal the beam is level and that index is the answer."
      idea={{
        idea: "We never add up the right side. Once the total is known, the right side is whatever is left over: total − leftSum − a[i].",
        correct: "Left part + a[i] + right part always equals the total, so the formula gives the true right sum at every i. Every index is tried in order, so the first balancing index is found, and −1 is returned only if none balances.",
        cost: "One pass for the total and one pass for the pivot: O(n) time. Only total and leftSum are stored: O(1) extra space. Adding both sides from scratch at every i would be O(n²).",
      }}
      code={EQ_CODE}
      frames={frames}
      runKey={a.join()}
      isDefault={a.join() === "1,3,5,2,2"}
      headline={`a = ${show(a)}`}
      render={(f) => {
        const { i, left, right, found, done } = f.state;
        const diff = right == null ? 0 : right - left;
        const angle = right == null ? 0 : Math.max(-12, Math.min(12, diff * 2.5));
        const level = right != null && diff === 0;
        return (
          <>
            <DzArray
              name="a"
              proof="array"
              label={`Array ${show(a)}`}
              values={a}
              tones={a.map((_, k): Tone | undefined => (found === k ? "ok" : i < 0 ? (done ? "faint" : undefined) : k < i ? "alt" : k === i ? "look" : "alt2"))}
              pointers={i >= 0 ? [{ at: i, label: "i" }] : []}
            />
            <div className="dp-seesaw" data-proof="seesaw" role="img" aria-label={right == null ? "Seesaw waiting" : `leftSum ${left}, rightSum ${right}${level ? ", balanced" : ""}`}>
              <div className="dp-beam-wrap">
                <div className={level ? "dp-beam is-level" : "dp-beam"} style={{ transform: `rotate(${angle}deg)` }}>
                  <span className="dp-pan is-left">
                    leftSum
                    <b>{left}</b>
                  </span>
                  <span className="dp-pan is-right">
                    rightSum
                    <b>{right ?? "?"}</b>
                  </span>
                </div>
                <span className="dp-pivot" />
                <span className="dp-pivot-label">{i >= 0 ? `pivot a[${i}] = ${a[i]}` : "pivot"}</span>
              </div>
            </div>
            {done ? found != null ? <DzResult>equilibrium index = <b>{found}</b></DzResult> : <DzResult state="bad">no index balances → <b>-1</b></DzResult> : <DzResult state="wait">checking index {i < 0 ? 0 : i} of {n - 1}…</DzResult>}
          </>
        );
      }}
      controls={
        <TryOwn
          label="Your array (up to 10 numbers, 0 to 50)"
          value={a.join(", ")}
          onValue={(t) => setA(toNums(t))}
          check={listCheck({ min: 0, max: 50, minLen: 2, maxLen: 10, sample: "1, 3, 5, 2, 2" })}
          examples={[{ value: "1, 3, 5, 2, 2" }, { value: "3, 1, 4, 2" }]}
        />
      }
      predict={{ question: "a = [1, 3, 5, 2, 2], total = 13. At i = 2, leftSum = 4. Will it balance?", context: "An index i balances (is an equilibrium index) when the sum of the values on its left equals the sum of the values on its right.", options: ["Yes: rightSum = 13 − 4 − 5 = 4", "No: rightSum = 13 − 4 = 9"], answer: 0, explain: "a[2] = 5 is on the pivot, so it is subtracted too: 13 − 4 − 5 = 4 = leftSum." }}
      challenges={[
        { kind: "choice", prompt: "a = [1, 3, 5, 2, 2]. At i = 2, rightSum = ?", context: "An equilibrium index i is one where the sum of the values on its left equals the sum on its right. The code keeps leftSum, works out rightSum = total − leftSum − a[i], and returns -1 if no index works.", options: ["13 − 4 − 5 = 4", "13 − 4 = 9", "5 + 2 + 2 = 9"], answer: 0, explain: "rightSum = total − leftSum − a[i] = 13 − 4 − 5 = 4.", hint: "Step to i = 2 and read the right pan.", proof: '[data-proof="seesaw"]' },
        { kind: "choice", prompt: "Why is a[i] subtracted as well?", context: "An equilibrium index i is one where the sum of the values on its left equals the sum on its right. The code keeps leftSum, works out rightSum = total − leftSum − a[i], and returns -1 if no index works.", options: ["a[i] sits on the pivot, on neither side", "To make the sums smaller"], answer: 0, explain: "The left side is before i and the right side is after i; the element at i belongs to neither.", hint: "Look at the amber cell under the pivot.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "What does the algorithm return for [3, 1, 4, 2]?", context: "An equilibrium index i is one where the sum of the values on its left equals the sum on its right. The code keeps leftSum, works out rightSum = total − leftSum − a[i], and returns -1 if no index works.", options: ["-1", "2", "1"], answer: 0, explain: "total = 10. leftSum vs rightSum: 0 vs 7, 3 vs 6, 4 vs 2, 8 vs 0. None are equal, so -1.", hint: "Try the 3, 1, 4, 2 chip.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

/* ================================================================= 4. Sliding window */

type WinMode = "max" | "min" | "count";
const WIN_CODE: Record<WinMode, string> = {
  max: "window = sum of a[0..k-1]; best = window\nfor i = k to n-1:\n    window = window + a[i] - a[i-k]\n    best = max(best, window)\nreturn best",
  min: "window = sum of a[0..k-1]; best = window\nfor i = k to n-1:\n    window = window + a[i] - a[i-k]\n    best = min(best, window)\nreturn best",
  count: "window = sum of a[0..k-1]; count = 0\nif window >= T: count = count + 1\nfor i = k to n-1:\n    window = window + a[i] - a[i-k]\n    if window >= T: count = count + 1\nreturn count",
};
const WIN_DEFAULT: Record<WinMode, { a: number[]; k: number; t: number }> = {
  max: { a: [2, 1, 5, 1, 3, 2], k: 3, t: 9 },
  min: { a: [4, 2, 7, 1, 3], k: 2, t: 9 },
  count: { a: [3, 1, 4, 2, 5], k: 3, t: 9 },
};

type WinState = { start: number; sums: number[]; best: number; bestAt: number; count: number; out: number | null; inn: number | null; done: boolean };

function winFrames(a: number[], k: number, mode: WinMode, T: number): Frame<WinState>[] {
  const n = a.length;
  let window = a.slice(0, k).reduce((x, y) => x + y, 0);
  let best = window;
  let bestAt = 0;
  let count = window >= T ? 1 : 0;
  const sums = [window];
  const name = mode === "count" ? "count" : "best";
  const vars = (i: number | string): [string, string | number][] => [["i", i], ["window", window], mode === "count" ? ["count", count] : ["best", best], ...(mode === "count" ? ([["T", T]] as [string, number][]) : []), ["k", k]];
  const frames: Frame<WinState>[] = [
    {
      line: mode === "count" ? [0, 1] : 0,
      caption: mode === "count" ? `First window ${a.slice(0, k).join(" + ")} = ${window}. ${window} ${window >= T ? "≥" : "<"} ${T}, so count = ${count}.` : `First window ${a.slice(0, k).join(" + ")} = ${window}; ${name} = ${window}.`,
      why:
        mode === "count"
          ? `The first window has nothing to reuse, so its ${k} elements are added once. It must be tested against T too, or a qualifying first window would be missed.`
          : `The first window has nothing to reuse, so its ${k} elements are added once. It is the only window seen so far, so it is the ${mode === "max" ? "largest" : "smallest"} so far.`,
      vars: vars("–"),
      state: { start: 0, sums: [...sums], best, bestAt, count, out: null, inn: null, done: false },
    },
  ];
  for (let i = k; i < n; i++) {
    const before = window;
    window = window + a[i] - a[i - k];
    sums.push(window);
    let tail = "";
    if (mode === "max") {
      if (window > best) { best = window; bestAt = i - k + 1; tail = `New best = ${best}.`; } else tail = `best stays ${best}.`;
    } else if (mode === "min") {
      if (window < best) { best = window; bestAt = i - k + 1; tail = `New best = ${best}.`; } else tail = `best stays ${best}.`;
    } else {
      if (window >= T) { count++; tail = `${window} ≥ ${T}, so count = ${count}.`; } else tail = `${window} < ${T}, count stays ${count}.`;
    }
    frames.push({
      line: mode === "count" ? [3, 4] : [2, 3],
      caption: `Slide: ${before} + ${a[i]} − ${a[i - k]} = ${window}. ${tail}`,
      why:
        k > 1
          ? `The old window ${i - k}..${i - 1} and the new window ${i - k + 1}..${i} share ${k - 1} element${k - 1 === 1 ? "" : "s"} (${a.slice(i - k + 1, i).join(", ")}). Only a[${i - k}] = ${a[i - k]} leaves and a[${i}] = ${a[i]} enters, so two operations give the new sum instead of re-adding all ${k}.`
          : `With k = 1 each window is a single element: a[${i - k}] = ${a[i - k]} leaves and a[${i}] = ${a[i]} enters.`,
      vars: vars(i),
      state: { start: i - k + 1, sums: [...sums], best, bestAt, count, out: i - k, inn: i, done: false },
    });
  }
  frames.push({
    line: mode === "count" ? 5 : 4,
    caption: mode === "count" ? `Window sums ${sums.join(", ")}. Return count = ${count}.` : `Window sums ${sums.join(", ")}. Return ${name} = ${best} (elements ${a.slice(bestAt, bestAt + k).join(", ")}).`,
    why: `There are exactly n − k + 1 = ${n - k + 1} windows of size ${k}, and the loop produced every one of them, so ${mode === "count" ? "the count covers all windows" : `${best} really is the ${mode === "max" ? "largest" : "smallest"} window sum`}. Sliding skips the re-adding, never a window.`,
    vars: vars("–"),
    state: { start: mode === "count" ? n - k : bestAt, sums: [...sums], best, bestAt, count, out: null, inn: null, done: true },
  });
  return frames;
}

export function WindowDemo() {
  const [mode, setMode] = useState<WinMode>("max");
  const [a, setA] = useState(WIN_DEFAULT.max.a);
  const [k, setK] = useState(WIN_DEFAULT.max.k);
  const [T, setT] = useState(9);
  const kk = Math.min(k, a.length);
  const frames = useMemo(() => winFrames(a, kk, mode, T), [a, kk, mode, T]);
  const n = a.length;
  const choose = (m: WinMode) => {
    setMode(m);
    setA(WIN_DEFAULT[m].a);
    setK(WIN_DEFAULT[m].k);
    setT(WIN_DEFAULT[m].t);
  };
  const isDefault = a.join() === WIN_DEFAULT[mode].a.join() && kk === WIN_DEFAULT[mode].k && T === 9;
  const top = Math.max(1, ...frames[frames.length - 1].state.sums, mode === "count" ? T : 0);

  return (
    <AlgoDemo
      topicId="dprefix"
      conceptId="daa-p-window"
      title="Sliding window: + the new element, − the old one"
      caption="The amber frame is the window of k elements. Neighbouring windows overlap in k − 1 elements, so each slide only adds the element that comes in (+) and removes the one that leaves (−). The bars are the window sums; the best one turns green. The counter compares this with re-adding k elements for every window."
      idea={{
        idea: "Two neighbouring windows share all but two elements. So the next window sum is the old sum + the element entering − the element leaving.",
        correct: "If window = a[i−k] + … + a[i−1], then window + a[i] − a[i−k] = a[i−k+1] + … + a[i], which is exactly the next window. The loop visits all n − k + 1 windows, so no window is missed.",
        cost: "k additions for the first window, then 2 operations for each of the other n − k windows: O(n) time, O(1) extra space. Re-adding every window costs k each, O(n·k).",
      }}
      code={WIN_CODE[mode]}
      codeLabel={mode === "max" ? "Pseudocode (Q12, with max for Q6)" : mode === "min" ? "Pseudocode (Q12)" : "Pseudocode (Q14)"}
      frames={frames}
      runKey={`${mode}|${a.join()}|${kk}|${T}`}
      isDefault={isDefault}
      headline={`a = ${show(a)}, k = ${kk}${mode === "count" ? `, T = ${T}` : ""}`}
      render={(f, index) => {
        const s = f.state;
        const windowsDone = s.sums.length;
        return (
          <>
            <DzArray
              name="a"
              proof="array"
              label={`Array ${show(a)} with a window of ${kk}`}
              values={a}
              frame={{ from: s.start, to: s.start + kk - 1, tone: s.done && mode !== "count" ? "ok" : "look" }}
              tones={a.map((_, i): Tone | undefined => (i === s.out ? "bad" : i === s.inn ? "ok" : i >= s.start && i < s.start + kk ? "main" : "faint"))}
              pointers={s.inn != null ? [{ at: s.inn, label: "i" }, { at: s.out ?? 0, label: "i−k", tone: "bad", below: true }] : []}
            />
            <div className="dp-delta" aria-live="polite">
              {s.out != null && s.inn != null ? (
                <>
                  <span key={`o${index}`} className="dz-chip is-out">− {a[s.out]}</span>
                  <span key={`i${index}`} className="dz-chip is-ok">+ {a[s.inn]}</span>
                  <span className="dz-chip is-main">window = {s.sums[s.sums.length - 1]}</span>
                </>
              ) : (
                <span className="dz-chip is-main">window = {s.sums[s.done ? (mode === "count" ? s.sums.length - 1 : s.bestAt) : s.sums.length - 1]}</span>
              )}
            </div>
            <div className="dp-bars-wrap" data-proof="bars">
              {mode === "count" ? (
                <div className="dp-thr" style={{ bottom: `${Math.round((T / top) * 84) + 2}px` }}>
                  <span>T = {T}</span>
                </div>
              ) : null}
              <div className="dp-bars" role="img" aria-label={`Window sums ${s.sums.join(", ")}`}>
                {Array.from({ length: n - kk + 1 }, (_, w) => {
                  const v = s.sums[w];
                  const cls = v == null ? "" : mode === "count" ? (v >= T ? " is-pass" : " is-fail") : s.done && w === s.bestAt ? " is-best" : w === windowsDone - 1 && !s.done ? " is-now" : w === s.bestAt ? " is-best" : "";
                  return (
                    <div key={w} className={`dp-bar${cls}`}>
                      <span>{v ?? ""}</span>
                      {v != null ? <i style={{ height: `${Math.max(4, Math.round((v / top) * 84))}px` } as CSSProperties} /> : null}
                    </div>
                  );
                })}
              </div>
            </div>
            {s.done ? (
              <DzResult>{mode === "count" ? <>count = <b>{s.count}</b></> : <>{mode === "max" ? "maximum" : "minimum"} sum = <b>{s.best}</b> (elements {a.slice(s.bestAt, s.bestAt + kk).join(", ")})</>}</DzResult>
            ) : null}
            <DzOps
              items={[
                { label: "Brute force", value: windowsDone * kk, tone: "bad", note: `re-adds ${kk} elements for each window: O(n·k)` },
                { label: "Sliding window", value: kk + 2 * (windowsDone - 1), tone: "ok", note: "first window once, then + new and − old: O(n)" },
              ]}
            />
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Mode" value={mode} onChange={choose} options={[{ value: "max", label: "Max sum (Q6)" }, { value: "min", label: "Min sum (Q12)" }, { value: "count", label: "Count ≥ T (Q14)" }]} />
          <TryOwn
            label="Your array (up to 12 numbers, 0 to 50)"
            value={a.join(", ")}
            onValue={(t) => setA(toNums(t))}
            check={listCheck({ min: 0, max: 50, minLen: 2, maxLen: 12, sample: "2, 1, 5, 1, 3, 2" })}
            examples={mode === "max" ? [{ value: "2, 1, 5, 1, 3, 2" }] : mode === "min" ? [{ value: "4, 2, 7, 1, 3" }] : [{ value: "3, 1, 4, 2, 5" }]}
          />
          <TryOwn label={`Window size k (1 to ${a.length})`} value={String(kk)} onValue={(t) => setK(Number(t))} check={numCheck(1, a.length, "k")} maxLength={2} inputMode="numeric" />
          {mode === "count" ? <TryOwn label="Threshold T (0 to 300)" value={String(T)} onValue={(t) => setT(Number(t))} check={numCheck(0, 300, "T")} maxLength={3} inputMode="numeric" /> : null}
        </>
      }
      predict={{ question: "[2, 1, 5, 1, 3, 2], k = 3. The first window is 8. The next window sum is…", context: "A window is k neighbouring elements, and its window sum is their total. Each step slides the window one place to the right.", options: ["8 + 1 − 2 = 7", "1 + 5 + 1 = 7 (re-added)", "8 + 1 = 9"], answer: 0, explain: "Add the new element (1) and remove the one that leaves (2): 8 + 1 − 2 = 7. Same number as re-adding, but only two operations." }}
      challenges={[
        { kind: "choice", prompt: "Max sum of 3 consecutive elements in [2, 1, 5, 1, 3, 2]?", options: ["9 (elements 5, 1, 3)", "8 (elements 2, 1, 5)", "11"], answer: 0, explain: "Window sums 8, 7, 9, 6 → maximum = 9.", hint: "Look for the green bar in Max sum mode.", proof: '[data-proof="bars"]' },
        { kind: "choice", prompt: "a = [3, 1, 4, 2, 5], k = 3, T = 9. count = ?", context: "count is the number of windows (k neighbouring elements) whose sum is at least T.", options: ["1", "2", "3"], answer: 0, explain: "Sums 8, 7, 11. Only 11 ≥ 9.", hint: "Switch to Count ≥ T and look at the bars above the red line.", proof: '[data-proof="bars"]' },
        { kind: "choice", prompt: "Why is the sliding window O(n) and not O(n·k)?", options: ["Each slide does one + and one −, whatever k is", "It skips some windows"], answer: 0, explain: "Every window is still checked, but each costs 2 operations instead of k.", hint: "Compare the two bars in the counter.", proof: '[data-proof="ops"]' },
      ]}
    />
  );
}

/* ================================================================= 5. Pair sum with two pointers */

const PAIR_CODE = "l = 0; r = n-1\nwhile l < r:\n    sum = a[l] + a[r]\n    if sum == S: return (a[l], a[r])\n    else if sum < S: l = l + 1\n    else: r = r - 1\nreturn not found";

type PairState = { l: number; r: number; sum: number | null; found: boolean; done: boolean; checks: number };

function pairFrames(a: number[], S: number): Frame<PairState>[] {
  let l = 0;
  let r = a.length - 1;
  let checks = 0;
  const frames: Frame<PairState>[] = [{ line: 0, caption: `l = 0 at the smallest (${a[0]}), r = ${r} at the largest (${a[r]}).`, why: "Because the array is sorted, the two ends give us control: moving l right can only make the sum bigger, and moving r left can only make it smaller. Every candidate pair lies between l and r.", vars: [["l", l], ["r", r], ["sum", "–"], ["S", S]], state: { l, r, sum: null, found: false, done: false, checks } }];
  while (l < r) {
    const sum = a[l] + a[r];
    checks++;
    if (sum === S) {
      frames.push({ line: [1, 2, 3], caption: `sum = ${a[l]} + ${a[r]} = ${sum} = S: return (${a[l]}, ${a[r]}).`, why: `The question only asks for one pair, so we can stop at the first match. It took ${checks} sum${checks === 1 ? "" : "s"}, not every pair.`, vars: [["l", l], ["r", r], ["sum", sum], ["S", S]], state: { l, r, sum, found: true, done: true, checks } });
      return frames;
    }
    if (sum < S) {
      frames.push({ line: [2, 4], caption: `sum = ${a[l]} + ${a[r]} = ${sum} < ${S}: too small, so move l right.`, why: `${a[r]} is the largest value still in play, and even ${a[l]} + ${a[r]} is below ${S}. So ${a[l]} cannot reach ${S} with any partner: it is safe to drop it for good.`, vars: [["l", l], ["r", r], ["sum", sum], ["S", S]], state: { l, r, sum, found: false, done: false, checks } });
      l++;
    } else {
      frames.push({ line: [2, 5], caption: `sum = ${a[l]} + ${a[r]} = ${sum} > ${S}: too big, so move r left.`, why: `${a[l]} is the smallest value still in play, and even ${a[l]} + ${a[r]} is above ${S}. So ${a[r]} is too big with every partner: it is safe to drop it for good.`, vars: [["l", l], ["r", r], ["sum", sum], ["S", S]], state: { l, r, sum, found: false, done: false, checks } });
      r--;
    }
  }
  frames.push({ line: 6, caption: `l = r = ${l}: the pointers met, so no pair adds up to ${S}.`, why: "Each move threw away one value that could not be in any answer. When l meets r only one element is left, and a pair needs two, so no valid pair was skipped.", vars: [["l", l], ["r", r], ["sum", "–"], ["S", S]], state: { l, r, sum: null, found: false, done: true, checks } });
  return frames;
}

/** Pair checks made by two nested loops (i < j) before the first pair with sum S, or all pairs. */
function nestedChecks(a: number[], S: number) {
  let c = 0;
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++) {
      c++;
      if (a[i] + a[j] === S) return c;
    }
  return c;
}

export function PairDemo() {
  const [a, setA] = useState([1, 3, 4, 6, 9]);
  const [S, setS] = useState(10);
  const frames = useMemo(() => pairFrames(a, S), [a, S]);
  const nested = nestedChecks(a, S);
  const presets = ["10", "13", "7"];

  return (
    <AlgoDemo
      topicId="dprefix"
      conceptId="daa-p-pair"
      title="Pair sum: l and r walk inwards"
      caption="l starts at the left end and r at the right end of a sorted array. Too small → l moves right; too big → r moves left; equal → found. Each move rules out one value for good, which is why one pass is enough. The counter compares this with checking every pair in two nested loops."
      idea={{
        idea: "In a sorted array, one comparison can rule out a whole value. If a[l] + a[r] is too small, a[l] is too small even with the biggest partner; if too big, a[r] is too big even with the smallest.",
        correct: "A value is dropped only when it cannot be part of any pair with sum S. So if a pair exists, its two values are never dropped and the pointers must reach it before they meet.",
        cost: "Every step moves l or r one place inwards, so there are at most n − 1 steps: O(n) time and O(1) extra space. Nested loops check n(n − 1)/2 pairs: O(n²). (If the array is not sorted, sorting first costs O(n log n).)",
      }}
      code={PAIR_CODE}
      frames={frames}
      runKey={`${a.join()}|${S}`}
      isDefault={a.join() === "1,3,4,6,9" && S === 10}
      headline={`a = ${show(a)}, S = ${S}`}
      render={(f) => {
        const s = f.state;
        return (
          <>
            <DzArray
              name="a (sorted)"
              proof="array"
              label={`Sorted array ${show(a)}`}
              values={a}
              tones={a.map((_, i): Tone | undefined => (s.found && (i === s.l || i === s.r) ? "ok" : i < s.l || i > s.r ? "faint" : i === s.l ? "look" : i === s.r ? "alt" : undefined))}
              pointers={s.done && !s.found ? [] : [{ at: s.l, label: "l" }, { at: s.r, label: "r", tone: "alt" }]}
            />
            {s.sum != null ? (
              <p className="dz-big" data-proof="sum">
                {a[s.l]} + {a[s.r]} = <b>{s.sum}</b> {s.sum === S ? "= S ✔" : s.sum < S ? `< ${S} → l →` : `> ${S} → ← r`}
              </p>
            ) : null}
            {s.done ? s.found ? <DzResult>pair found: <b>({a[s.l]}, {a[s.r]})</b></DzResult> : <DzResult state="bad">pointers met → <b>not found</b></DzResult> : null}
            <DzOps
              items={[
                { label: "Nested loops", value: nested, tone: "bad", note: `pair checks until a pair is found (all ${(a.length * (a.length - 1)) / 2} if none): O(n²)` },
                { label: "Two pointers", value: s.checks, tone: "ok", note: `sums checked so far (at most ${a.length - 1}): O(n)` },
              ]}
            />
          </>
        );
      }}
      controls={
        <>
          <TryOwn
            label="Sorted array (up to 12 numbers, 0 to 99)"
            value={a.join(", ")}
            onValue={(t) => setA(toNums(t))}
            check={listCheck({ min: 0, max: 99, minLen: 2, maxLen: 12, sample: "1, 3, 4, 6, 9", sorted: true })}
            examples={[{ value: "1, 3, 4, 6, 9" }]}
          />
          <TryOwn label="Target sum S (0 to 200)" value={String(S)} onValue={(t) => setS(Number(t))} check={numCheck(0, 200, "S")} maxLength={3} inputMode="numeric" examples={presets.map((value) => ({ value, label: `S = ${value}` }))} />
        </>
      }
      predict={{ question: "a = [1, 3, 4, 6, 9], S = 10. When does the two-pointer loop find a pair?", context: "Two-pointer pair sum: the array a is sorted, l starts at the left end, r starts at the right end, and we look for a[l] + a[r] = S.", options: ["In the first step: 1 + 9 = 10", "In the third step: 4 + 6 = 10"], answer: 0, explain: "1 + 9 already equals 10, so it returns (1, 9) at once. 4 + 6 is another pair with the same sum." }}
      challenges={[
        { kind: "choice", prompt: "a = [1, 3, 4, 6, 9], S = 13. First sum 1 + 9 = 10. What happens next?", context: "Two-pointer pair sum: the array a is sorted, l starts at the left end, r starts at the right end, and we look for a[l] + a[r] = S.", options: ["l moves right", "r moves left", "Both stop"], answer: 0, explain: "10 < 13 is too small, so l moves right to a larger value. Then 3 + 9 = 12, then 4 + 9 = 13 found.", hint: "Try the S = 13 chip.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "Why must the array be sorted?", context: "Two-pointer pair sum: the array a is sorted, l starts at the left end, r starts at the right end, and we look for a[l] + a[r] = S.", options: ["So moving l right always increases the sum and moving r left always decreases it", "So the pair is always at the two ends"], answer: 0, explain: "Sorted order is what lets one comparison rule out a whole value: a[l] too small even with the largest partner, or a[r] too big even with the smallest. So every pointer move is safe and no pair is skipped.", hint: "Read “Why it works” in the Key idea panel.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "For n = 1000, checking every pair takes about…", options: ["500,000 pair checks", "999 checks", "1,000 checks"], answer: 0, explain: "n(n − 1)/2 ≈ 500,000 for nested loops, vs at most 999 pointer moves.", hint: "Compare the bars in the counter.", proof: '[data-proof="ops"]' },
      ]}
    />
  );
}

/* ================================================================= 6. In place: remove duplicates and reverse */

type IpMode = "dup" | "rev";
const DUP_CODE = "if n == 0: return 0\nslow = 0\nfor fast = 1 to n-1:\n    if a[fast] != a[slow]:\n        slow = slow + 1\n        a[slow] = a[fast]\nreturn slow + 1";
const REV_CODE = "l = 0; r = n-1\nwhile l < r:\n    swap a[l] and a[r]\n    l = l + 1; r = r - 1";

type IpState = { a: number[]; p1: number; p2: number; swap: [number, number] | null; write: number | null; done: boolean; result?: number };

function dupFrames(input: number[]): Frame<IpState>[] {
  const a = [...input];
  let slow = 0;
  const frames: Frame<IpState>[] = [{ line: [0, 1], caption: "slow = 0: a[0] is the start of the unique part.", why: "The rule we keep all the way: a[0..slow] holds each value seen so far exactly once. A single element has no duplicates, so the rule is true at the start.", vars: [["slow", 0], ["fast", "–"], ["a[slow]", a[0]], ["a[fast]", "–"]], state: { a: [...a], p1: 0, p2: -1, swap: null, write: null, done: false } }];
  for (let fast = 1; fast < a.length; fast++) {
    if (a[fast] !== a[slow]) {
      frames.push({ line: [2, 3], caption: `fast = ${fast}: a[fast] = ${a[fast]} ≠ a[slow] = ${a[slow]}, a new value.`, why: `The array is sorted, so all copies of ${a[slow]} sit together and nothing smaller can appear later. A value different from the last unique value a[slow] has therefore never been kept before.`, vars: [["slow", slow], ["fast", fast], ["a[slow]", a[slow]], ["a[fast]", a[fast]]], state: { a: [...a], p1: slow, p2: fast, swap: null, write: null, done: false } });
      slow++;
      a[slow] = a[fast];
      frames.push({ line: [4, 5], caption: `slow = ${slow}; a[${slow}] = ${a[fast]}. The unique part is now ${show(a.slice(0, slow + 1))}.`, why: `Position ${slow} is the first free slot after the unique part. Overwriting it is safe: slow never passes fast, so fast has already read whatever was there.`, vars: [["slow", slow], ["fast", fast], ["a[slow]", a[slow]], ["a[fast]", a[fast]]], state: { a: [...a], p1: slow, p2: fast, swap: null, write: slow, done: false } });
    } else {
      frames.push({ line: [2, 3], caption: `fast = ${fast}: a[fast] = a[slow] = ${a[fast]}, a duplicate: skip it.`, why: `${a[fast]} is already the last value kept, so copying it would repeat it. slow stays put and only fast moves on.`, vars: [["slow", slow], ["fast", fast], ["a[slow]", a[slow]], ["a[fast]", a[fast]]], state: { a: [...a], p1: slow, p2: fast, swap: null, write: null, done: false } });
    }
  }
  frames.push({ line: 6, caption: `Return slow + 1 = ${slow + 1}: the first ${slow + 1} positions are ${show(a.slice(0, slow + 1))}.`, why: `slow is an index, so the unique part a[0..${slow}] has slow + 1 elements. Whatever is left after it is old data and is simply ignored.`, vars: [["slow", slow], ["fast", "–"], ["return", slow + 1], ["a[fast]", "–"]], state: { a: [...a], p1: slow, p2: -1, swap: null, write: null, done: true, result: slow + 1 } });
  return frames;
}

function revFrames(input: number[]): Frame<IpState>[] {
  const a = [...input];
  let l = 0;
  let r = a.length - 1;
  const frames: Frame<IpState>[] = [{ line: 0, caption: `l = 0, r = ${r}.`, why: `Reversing sends the element at index i to index n − 1 − i. The two ends (0 and ${r}) are such a mirror pair, so we start there.`, vars: [["l", l], ["r", r], ["a[l]", a[l]], ["a[r]", a[r]]], state: { a: [...a], p1: l, p2: r, swap: null, write: null, done: false } }];
  while (l < r) {
    const x = a[l];
    const y = a[r];
    [a[l], a[r]] = [a[r], a[l]];
    frames.push({ line: [1, 2], caption: `${l} < ${r}: swap ${x}↔${y} → ${show(a)}.`, why: `${l} + ${r} = n − 1, so indices ${l} and ${r} are mirror positions. One swap puts both ${y} and ${x} in their final places, with only one temporary variable.`, vars: [["l", l], ["r", r], ["a[l]", a[l]], ["a[r]", a[r]]], state: { a: [...a], p1: l, p2: r, swap: [l, r], write: null, done: false } });
    l++;
    r--;
    frames.push({ line: 3, caption: `Move both inwards: l = ${l}, r = ${r}.`, why: "Everything outside l..r is now final. What is left in the middle is the same problem, only smaller.", vars: [["l", l], ["r", r], ["a[l]", a[l] ?? "–"], ["a[r]", a[r] ?? "–"]], state: { a: [...a], p1: l, p2: r, swap: null, write: null, done: false } });
  }
  frames.push({ line: 1, caption: `${l === r ? `l = r = ${l}` : `l = ${l} > r = ${r}`}: l < r is false, so stop. Result ${show(a)}.`, why: l === r ? "The middle element is its own mirror, so it is already in place. Swapping any further would start undoing the earlier swaps." : "Every mirror pair has been swapped exactly once. Swapping any further would start undoing the earlier swaps.", vars: [["l", l], ["r", r], ["a[l]", a[l] ?? "–"], ["a[r]", a[r] ?? "–"]], state: { a: [...a], p1: l, p2: r, swap: null, write: null, done: true } });
  return frames;
}

export function InPlaceDemo() {
  const [mode, setMode] = useState<IpMode>("dup");
  const [dup, setDup] = useState([1, 1, 2, 3, 3, 3, 4]);
  const [rev, setRev] = useState([10, 20, 30, 40, 50]);
  const frames = useMemo(() => (mode === "dup" ? dupFrames(dup) : revFrames(rev)), [mode, dup, rev]);
  const input = mode === "dup" ? dup : rev;

  return (
    <AlgoDemo
      topicId="dprefix"
      conceptId="daa-p-inplace"
      title="In place: slow/fast pointers and swapping ends"
      caption="Remove duplicates: fast scans ahead; slow marks the end of the unique part, which turns green and stays correct after every step. Reverse: each swap fixes one mirror pair for good, then l and r move inwards until they meet. No second array is used."
      idea={
        mode === "dup"
          ? {
              idea: "In a sorted array, copies of a value sit side by side. So a value is new exactly when it differs from the last value kept, a[slow]; one comparison decides it.",
              correct: "After every step, a[0..slow] holds each value seen so far exactly once, in order. slow never passes fast, so a write never destroys a value that has not been read yet. When fast reaches the end, a[0..slow] is the full answer.",
              cost: "fast visits each index once and each visit does one comparison and at most one copy: O(n) time. Only two indexes are stored: O(1) extra space, instead of the O(n) a second array would need.",
            }
          : {
              idea: "Reversing sends index i to index n − 1 − i. Swapping a[l] with its mirror a[r] puts two elements in their final place at once.",
              correct: "Before each swap, everything outside l..r is already in its final place. Each swap fixes the next mirror pair, and the loop stops when l meets r, so every pair is swapped exactly once and none is swapped back.",
              cost: "About n / 2 swaps (⌊n/2⌋ exactly): O(n) time. One temporary variable for the swap: O(1) extra space.",
            }
      }
      code={mode === "dup" ? DUP_CODE : REV_CODE}
      codeLabel={mode === "dup" ? "Pseudocode (Q11)" : "Pseudocode (Q13)"}
      frames={frames}
      runKey={`${mode}|${input.join()}`}
      isDefault={mode === "dup" ? dup.join() === "1,1,2,3,3,3,4" : rev.join() === "10,20,30,40,50"}
      headline={`a = ${show(input)}`}
      render={(f) => {
        const s = f.state;
        const tones = s.a.map((_, i): Tone | undefined => {
          if (mode === "dup") {
            if (i === s.write) return "look";
            if (i <= s.p1) return "ok";
            if (i === s.p2) return "alt";
            return s.done ? "faint" : undefined;
          }
          if (s.swap && (i === s.swap[0] || i === s.swap[1])) return "look";
          if (i < s.p1 || i > s.p2) return "ok";
          if (s.done) return "ok";
          return undefined;
        });
        return (
          <>
            <DzArray
              name="a"
              proof="array"
              label={`Array ${show(s.a)}`}
              values={s.a}
              tones={tones}
              swap={s.swap}
              faintFrom={mode === "dup" && s.done ? (s.result ?? 0) : undefined}
              pointers={
                mode === "dup"
                  ? [{ at: s.p1, label: "slow", tone: "look" as const }, ...(s.p2 >= 0 ? [{ at: s.p2, label: "fast", tone: "alt" as const, below: true }] : [])]
                  : s.done ? [] : [{ at: s.p1, label: "l", tone: "look" as const }, { at: s.p2, label: "r", tone: "alt" as const }]
              }
            />
            {s.done ? (
              mode === "dup" ? <DzResult>returns <b>{s.result}</b>: unique part {show(s.a.slice(0, s.result))}</DzResult> : <DzResult>reversed: <b>{show(s.a)}</b></DzResult>
            ) : (
              <p className="dz-note-line">{mode === "dup" ? "Green = unique part so far. Blue = fast pointer scanning." : "Green = already in its final place."}</p>
            )}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Algorithm" value={mode} onChange={setMode} options={[{ value: "dup", label: "Remove duplicates (Q11)" }, { value: "rev", label: "Reverse (Q13)" }]} />
          {mode === "dup" ? (
            <TryOwn label="Sorted array (up to 12 numbers, 0 to 99)" value={dup.join(", ")} onValue={(t) => setDup(toNums(t))} check={listCheck({ min: 0, max: 99, minLen: 1, maxLen: 12, sample: "1, 1, 2, 3, 3, 3, 4", sorted: true })} examples={[{ value: "1, 1, 2, 3, 3, 3, 4" }, { value: "1, 3, 4, 6, 9" }]} />
          ) : (
            <TryOwn label="Array (up to 12 numbers, 0 to 99)" value={rev.join(", ")} onValue={(t) => setRev(toNums(t))} check={listCheck({ min: 0, max: 99, minLen: 1, maxLen: 12, sample: "10, 20, 30, 40, 50" })} examples={[{ value: "10, 20, 30, 40, 50" }, { value: "4, 2, 7, 1, 5, 3" }]} />
          )}
        </>
      }
      predict={{ question: "a = [1, 1, 2, 3, 3, 3, 4]. How many unique elements will it return?", context: "Remove duplicates in place works on a sorted array: it keeps one copy of each value at the front and returns how many values it kept.", options: ["4", "7", "3"], answer: 0, explain: "The unique values are 1, 2, 3, 4, so slow ends at index 3 and it returns 3 + 1 = 4." }}
      challenges={[
        { kind: "choice", prompt: "Remove duplicates compares a[fast] only with a[slow], not with every kept value. Why is that enough?", context: "Remove duplicates in place on a sorted array a: fast scans every element, and a[0..slow] holds the values kept so far.", options: ["The array is sorted, so all copies of a value sit next to each other", "a[slow] is always the largest value in the whole array", "It is not enough: some duplicates can remain"], answer: 0, explain: "Sorted order puts equal values side by side, so a repeat of any kept value can only be a repeat of the last one kept, a[slow]. On an unsorted array this method would fail.", hint: "Read “Key idea” in the Remove duplicates mode.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "When does slow move?", context: "Remove duplicates in place on a sorted array a: fast scans every element, and a[0..slow] holds the values kept so far.", options: ["Only when a[fast] differs from a[slow]", "Every time fast moves"], answer: 0, explain: "A duplicate is skipped; only a new value is copied to a[slow + 1].", hint: "Watch the amber slow arrow while fast moves on.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "Reversing [10, 20, 30, 40, 50] takes how many swaps?", options: ["2", "5", "4"], answer: 0, explain: "Swap 10↔50, swap 20↔40; then l = r = 2 stops the loop.", hint: "Switch to Reverse and count the swap steps.", proof: '[data-proof="array"]' },
      ]}
    />
  );
}
