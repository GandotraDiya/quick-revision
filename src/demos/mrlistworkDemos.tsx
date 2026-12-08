import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, intsCheck, toInts, type MFrame, type Tone } from "./mrKit";
import { int, listOf } from "./mrPy";

const at = (n: number, i: number, tone: Tone = "look") => Array.from({ length: n }, (_, j) => (j === i ? tone : undefined));

/* ================================================================= 1. Traversing a list */

function traverseFrames(a: number[]): MFrame<null>[] {
  const r = new Run(null);
  r.set("a", listOf(a));
  r.step(0, `a = [${a.join(", ")}]`);
  a.forEach((x, i) => {
    r.set("x", int(x));
    r.step(1, `By value: x = ${x}. The loop hands over the item itself.`, i === 0 ? "for x in a gives each item directly; there is no position number." : undefined, undefined, { a: { tones: at(a.length, i) } });
    r.print([x], " ", " ");
    r.step(2, `print ${x} with a space.`, undefined, undefined, { a: { tones: at(a.length, i) } });
  });
  r.print([]);
  r.step(3, "print() ends the line.");
  r.step(4, `By index: range(len(a)) = range(${a.length}) gives the positions 0 … ${a.length - 1}.`);
  a.forEach((x, i) => {
    r.set("i", int(i));
    r.step(4, `i = ${i}: a position, not an item.`, i === 0 ? "Use this form when you also need the position." : undefined, undefined, { a: { tones: at(a.length, i, "alt") } });
    r.print([i, x]);
    r.step(5, `a[${i}] = ${x}, so print shows ${i} ${x}.`, undefined, undefined, { a: { tones: at(a.length, i) } });
  });
  return r.frames;
}

export function ListTraverseDemo() {
  const [text, setText] = useState("5, 8, 2");
  const a = toInts(text);
  const frames = useMemo(() => traverseFrames(a), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  const code = `a = [${a.join(", ")}]
for x in a:
    print(x, end=" ")
print()
for i in range(len(a)):
    print(i, a[i])`;
  return (
    <MrDemo
      topicId="mrlistwork"
      conceptId="mr-lw-traverse"
      title="Two ways through a list: by value and by index"
      caption="The first loop goes by value: the loop variable x is the item (amber). The second goes by index: i is the position (blue) and a[i] fetches the item."
      idea={{ idea: "for x in a gives each item; for i in range(len(a)) gives each position.", remember: "Need the position too? Use range(len(a)) and a[i]." }}
      code={code}
      frames={frames}
      runKey={text}
      isDefault={text === "5, 8, 2"}
      headline="by value, then by index"
      controls={<TryOwn label="List a" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 6, sample: "5, 8, 2" })} examples={[{ value: "5, 8, 2" }, { value: "4, 1, 7, 3" }]} />}
      predict={{ context: "a = [5, 8, 2]. The by-index loop is: for i in range(len(a)): print(i, a[i])", question: "What does the by-index loop print on its second line?", options: ["1 8", "8 1", "1 5", "2 8"], answer: 0, explain: "i = 1 and a[1] = 8, so print(i, a[i]) shows 1 8." }}
      challenges={[
        { kind: "choice", prompt: "In for x in a, what is x?", options: ["Each item of the list", "Each position", "The length of the list", "The whole list"], answer: 0, explain: "Looping by value hands over the items directly." },
        { kind: "choice", prompt: "a = [5, 8, 2]. What does range(len(a)) give?", options: ["0, 1, 2", "5, 8, 2", "1, 2, 3", "0, 1, 2, 3"], answer: 0, explain: "len(a) is 3, and range(3) gives 0, 1, 2." },
        { kind: "choice", prompt: "Which loop should you use to print each position with its item?", options: ["for i in range(len(a))", "for x in a", "for x in len(a)", "while a"], answer: 0, explain: "Looping by index gives the position i, and a[i] is the item." },
      ]}
    />
  );
}

/* ================================================================= 2. + and * */

function opsFrames(a: number[], b: number[], k: number): MFrame<null>[] {
  const r = new Run(null);
  r.set("a", listOf(a), { tone: "main" });
  r.step(0, `a = [${a.join(", ")}]`);
  r.set("b", listOf(b), { tone: "alt" });
  r.step(1, `b = [${b.join(", ")}]`);
  const joined = [...a, ...b];
  r.set("a + b", listOf(joined), { tones: joined.map((_, i) => (i < a.length ? "main" : "alt")), note: "a new list: a and b are not changed" });
  r.print([listOf(joined)]);
  r.step(2, `a + b → [${joined.join(", ")}]: the items of a, then the items of b.`, "+ builds a brand-new list. Neither a nor b changes.");
  r.del("a + b");
  const rep = Array.from({ length: k }, () => a).flat();
  r.set(`a * ${k}`, listOf(rep), { tones: rep.map((_, i) => (Math.floor(i / Math.max(a.length, 1)) % 2 ? "alt2" : "main")), note: `a repeated ${k} times` });
  r.print([listOf(rep)]);
  r.step(3, `a * ${k} → the items of a, ${k} times over.`, "* repeats the list. Again a new list is made.");
  r.del(`a * ${k}`);
  r.print([listOf(a)]);
  r.step(4, `print(a) → still [${a.join(", ")}].`, "Neither + nor * changes the original lists.", undefined, { a: { tone: "ok" } });
  return r.frames;
}

export function ListOpsDemo() {
  const [aText, setA] = useState("1, 2");
  const [bText, setB] = useState("3, 4");
  const [k, setK] = useState(3);
  const a = toInts(aText);
  const b = toInts(bText);
  const frames = useMemo(() => opsFrames(a, b, k), [aText, bText, k]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrlistwork"
      conceptId="mr-lw-ops"
      title="+ joins, * repeats, and the originals stay the same"
      caption="a is teal and b is blue, so you can see where each item of the new list came from. The last step prints a again: it never changed."
      idea={{ idea: "+ joins two lists into a new list; * repeats a list.", remember: "Neither changes the original lists." }}
      code={`a = [${a.join(", ")}]\nb = [${b.join(", ")}]\nprint(a + b)\nprint(a * ${k})\nprint(a)`}
      frames={frames}
      runKey={`${aText}|${bText}|${k}`}
      isDefault={aText === "1, 2" && bText === "3, 4" && k === 3}
      headline="a + b and a * k"
      controls={
        <>
          <div className="dz-two">
            <TryOwn label="List a" value={aText} onValue={setA} check={intsCheck({ min: -99, max: 99, maxLen: 4, sample: "1, 2" })} examples={[{ value: "1, 2" }]} />
            <TryOwn label="List b" value={bText} onValue={setB} check={intsCheck({ min: -99, max: 99, maxLen: 4, sample: "3, 4" })} examples={[{ value: "3, 4" }]} />
          </div>
          <label className="dz-slider">
            <span>a *</span>
            <input type="range" min={0} max={4} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="Repeat count" />
            <b>{k}</b>
          </label>
        </>
      }
      predict={{ context: "a = [1, 2] and b = [3, 4]. The program runs print(a + b), then print(a * 3), then print(a).", question: "After print(a + b) and print(a * 3), what does print(a) show?", options: ["[1, 2]", "[1, 2, 3, 4]", "[1, 2, 1, 2, 1, 2]", "[]"], answer: 0, explain: "+ and * make new lists; a is unchanged." }}
      challenges={[
        { kind: "choice", prompt: "What does print([3, 4] + [1, 2]) show?", options: ["[3, 4, 1, 2]", "[1, 2, 3, 4]", "[4, 6]", "Error"], answer: 0, explain: "+ keeps the order: the left list first." },
        { kind: "choice", prompt: "What does print([0] * 4) show?", options: ["[0, 0, 0, 0]", "[0]", "[4]", "0"], answer: 0, explain: "* repeats the list 4 times." },
        { kind: "choice", prompt: "What is + on two lists called?", options: ["Concatenation", "Repetition", "Slicing", "Indexing"], answer: 0, explain: "Joining two lists into a new list is concatenation." },
      ]}
    />
  );
}

/* ================================================================= 3. Even and odd lists (Set 2 Q5) */

const EO_CODE = 'nums = list(map(int, input("Enter integers: ").split()))\neven = []\nodd = []\nfor n in nums:\n    if n % 2 == 0:\n        even.append(n)\n    else:\n        odd.append(n)\nresult = even + odd\nprint("Even list:", even)\nprint("Odd list:", odd)\nprint("Combined list:", result)';

function eoFrames(nums: number[]): MFrame<null>[] {
  const r = new Run(null);
  r.input("Enter integers: ", nums.join(" "));
  r.set("nums", listOf(nums));
  r.step(0, `split() breaks the line into words; map(int, …) turns each into an int → [${nums.join(", ")}].`);
  const even: number[] = [];
  const odd: number[] = [];
  r.set("even", listOf(even), { tone: "main" });
  r.step(1, "even = [] (an empty bucket).");
  r.set("odd", listOf(odd), { tone: "alt" });
  r.step(2, "odd = [] (an empty bucket).");
  nums.forEach((n, i) => {
    r.set("n", int(n));
    const isEven = ((n % 2) + 2) % 2 === 0;
    r.step([3, 4], `n = ${n}: ${n} % 2 = ${((n % 2) + 2) % 2} → ${isEven ? "even" : "odd"}.`, undefined, undefined, { nums: { tones: at(nums.length, i) } });
    if (isEven) even.push(n);
    else odd.push(n);
    r.set("even", listOf(even), { tone: "main", tones: isEven ? at(even.length, even.length - 1, "ok") : undefined });
    r.set("odd", listOf(odd), { tone: "alt", tones: !isEven ? at(odd.length, odd.length - 1, "ok") : undefined });
    r.step(isEven ? 5 : 7, `${isEven ? "even" : "odd"}.append(${n}).`, undefined, undefined, { nums: { tones: at(nums.length, i, "ok") } });
    r.set("even", listOf(even), { tone: "main" });
    r.set("odd", listOf(odd), { tone: "alt" });
  });
  const result = [...even, ...odd];
  r.del("n");
  r.set("result", listOf(result), { tones: result.map((_, i) => (i < even.length ? "main" : "alt")) });
  r.step(8, `result = even + odd → [${result.join(", ")}]: even numbers first.`, "+ joins the two lists into a new list.");
  r.print(["Even list:", listOf(even)]);
  r.step(9, "Display the even list.");
  r.print(["Odd list:", listOf(odd)]);
  r.step(10, "Display the odd list.");
  r.print(["Combined list:", listOf(result)]);
  r.step(11, "Display the combined list.");
  return r.frames;
}

export function EvenOddDemo() {
  const [text, setText] = useState("7 2 9 4 6 1");
  const nums = toInts(text);
  const frames = useMemo(() => eoFrames(nums), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrlistwork"
      conceptId="mr-lw-evenodd"
      title="Sort numbers into even and odd buckets, then join"
      caption="Each number is tested with n % 2 and dropped into the even list (teal) or the odd list (blue). At the end the two lists are joined with +, even numbers first."
      idea={{ idea: "Go through the list once and append each number to even or odd using n % 2. Then join with +.", remember: "result = even + odd keeps the even numbers first." }}
      code={EO_CODE}
      frames={frames}
      runKey={text}
      isDefault={text === "7 2 9 4 6 1"}
      headline={`input: ${nums.join(" ")}`}
      controls={<TryOwn label="Integers (separated by spaces)" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 8, sample: "7 2 9 4 6 1" })} examples={[{ value: "7 2 9 4 6 1", label: "7 2 9 4 6 1 (exam)" }, { value: "10 15 20 25" }, { value: "3 5 7" }]} />}
      predict={{ context: "A program reads numbers and puts each even one in a list even and each odd one in a list odd, in the order they come. Then result = even + odd. The input is 7 2 9 4 6 1.", question: "For 7 2 9 4 6 1, what is the combined list?", options: ["[2, 4, 6, 7, 9, 1]", "[7, 2, 9, 4, 6, 1]", "[1, 2, 4, 6, 7, 9]", "[7, 9, 1, 2, 4, 6]"], answer: 0, explain: "Even numbers in the order they came (2, 4, 6), then odd numbers (7, 9, 1)." }}
      challenges={[
        { kind: "choice", prompt: "Which test puts n in the even list?", options: ["n % 2 == 0", "n / 2 == 0", "n % 2 == 1", "n // 2 == 0"], answer: 0, explain: "An even number leaves remainder 0 when divided by 2." },
        { kind: "choice", context: "A program reads numbers and puts each even one in a list even, which starts as [], and each odd one in a list odd.", prompt: "For input 3 5 7, what is the even list?", options: ["[]", "[3, 5, 7]", "[0]", "None"], answer: 0, explain: "No number is even, so the list stays empty." },
        { kind: "choice", prompt: "What does list(map(int, input().split())) do with \"7 2 9\"?", options: ["Makes [7, 2, 9]", "Makes ['7', '2', '9']", "Makes 729", "Gives an error"], answer: 0, explain: "split() makes the words, map(int, …) turns each into an int, list() collects them." },
      ]}
    />
  );
}
