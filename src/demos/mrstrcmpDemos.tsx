import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, type MFrame } from "./mrKit";
import { bool, int, str } from "./mrPy";

/* ------------------------------------------------------------------ shared: two strings in cells */

type PairState = { a: string; b: string; at: number; done: boolean; verdict?: "ok" | "bad" };

/** Two strings, one character per cell with its ord() value under it. The pointer marks the position being compared. */
function StrPair({ a, b, at, done }: PairState) {
  const row = (s: string, name: string, other: string) => (
    <div className="mr-strrow">
      <span className="mr-name">{name}</span>
      <ol className="mr-cells">
        {s.split("").map((ch, i) => {
          const tone = i < at ? "ok" : i === at ? (done && ch !== other[i] ? "bad" : "look") : "plain";
          return (
            <li key={i} className={`mr-cell is-${tone}`}>
              <b>{ch === " " ? "␣" : ch}</b>
              <small>{ch.codePointAt(0)}</small>
            </li>
          );
        })}
        {s.length === 0 ? <li className="mr-empty">"" (empty)</li> : null}
      </ol>
    </div>
  );
  return (
    <div className="dz-box is-main" data-proof="strings">
      <p className="dz-label">Each character with its ord() value · {at >= 0 ? `comparing index ${at}` : "not started"}</p>
      {row(a, "s1", b)}
      {row(b, "s2", a)}
    </div>
  );
}

const strOk = (text: string) => {
  if (text.length === 0) return "Type a word.";
  if (text.length > 10) return "Keep it to 10 characters.";
  if (/[^\x20-\x7e]/.test(text)) return "Use plain letters, digits and symbols.";
  return null;
};

/* ================================================================= 1. ord() and the order of letters */

function ordFrames(w1: string, w2: string): MFrame<{ mark: number[]; cmp: boolean }>[] {
  const r = new Run<{ mark: number[]; cmp: boolean }>({ mark: [], cmp: false });
  r.print([65, 90, 97, 122]);
  r.step(0, "ord(\"A\") = 65, ord(\"Z\") = 90, ord(\"a\") = 97, ord(\"z\") = 122.", "All capital letters come first (65–90); all small letters come after (97–122).", { mark: [65, 90, 97, 122], cmp: false });
  let i = 0;
  while (i < Math.min(w1.length, w2.length) && w1[i] === w2[i]) i++;
  const c1 = w1.codePointAt(i);
  const c2 = w2.codePointAt(i);
  const result = w1 < w2;
  r.print([bool(result)]);
  r.step(
    1,
    i < Math.min(w1.length, w2.length)
      ? `"${w1}" < "${w2}": the first difference is at index ${i}: ord("${w1[i]}") = ${c1} and ord("${w2[i]}") = ${c2}, so the result is ${result ? "True" : "False"}.`
      : `"${w1}" < "${w2}": every compared character matches, so the shorter string is smaller → ${result ? "True" : "False"}.`,
    w1 === "Zebra" && w2 === "apple" ? "Z comes after a in the alphabet, but 90 < 97: Python compares numbers, not alphabet order." : undefined,
    { mark: [c1 ?? 0, c2 ?? 0].filter(Boolean), cmp: true },
  );
  return r.frames;
}

function OrdRuler({ marks }: { marks: number[] }) {
  const pos = (v: number) => `${((Math.min(Math.max(v, 60), 127) - 60) / 67) * 100}%`;
  return (
    <div className="dz-box is-main" data-proof="ruler">
      <p className="dz-label">Unicode numbers 60 → 127</p>
      <div className="mr-ruler" role="img" aria-label={`Capital letters 65 to 90, small letters 97 to 122; marked: ${marks.join(", ")}`}>
        <span className="mr-band is-cap" style={{ left: pos(65), width: `calc(${pos(91)} - ${pos(65)})` }}>A–Z</span>
        <span className="mr-band is-low" style={{ left: pos(97), width: `calc(${pos(123)} - ${pos(97)})` }}>a–z</span>
        {marks.map((m, i) => (
          <span key={`${m}-${i}`} className="mr-tick" style={{ left: pos(m) }}>
            {String.fromCodePoint(m)} {m}
          </span>
        ))}
      </div>
      <p className="dz-note-line">A–Z = 65 to 90 · a–z = 97 to 122</p>
    </div>
  );
}

export function StrOrdDemo() {
  const [w1, setW1] = useState("Zebra");
  const [w2, setW2] = useState("apple");
  const frames = useMemo(() => ordFrames(w1, w2), [w1, w2]);
  const code = `print(ord("A"), ord("Z"), ord("a"), ord("z"))\nprint("${w1}" < "${w2}")`;
  return (
    <MrDemo
      topicId="mrstrcmp"
      conceptId="mr-str-ord"
      title="ord(): why “Zebra” < “apple” is True"
      caption="The ruler shows where capital and small letters sit as numbers. Python compares these numbers, not alphabet order, so every capital letter is smaller than every small letter."
      idea={{ idea: "ord() gives the Unicode number of a character. Strings are compared using these numbers.", remember: "A–Z = 65–90, a–z = 97–122. Capitals are always smaller." }}
      code={code}
      frames={frames}
      runKey={`${w1}|${w2}`}
      isDefault={w1 === "Zebra" && w2 === "apple"}
      headline={`"${w1}" < "${w2}"`}
      render={(f) => (
        <>
          <OrdRuler marks={f.state.mark} />
          {f.state.cmp ? <StrPair a={w1} b={w2} at={(() => { let i = 0; while (i < Math.min(w1.length, w2.length) && w1[i] === w2[i]) i++; return i; })()} done /> : null}
        </>
      )}
      controls={
        <div className="dz-two">
          <TryOwn label="First word" value={w1} onValue={setW1} check={strOk} maxLength={10} examples={[{ value: "Zebra" }, { value: "apple" }]} />
          <TryOwn label="Second word" value={w2} onValue={setW2} check={strOk} maxLength={10} examples={[{ value: "apple" }, { value: "banana" }]} />
        </div>
      }
      predict={{ question: "What does print(\"Zebra\" < \"apple\") show?", options: ["True", "False", "Error"], answer: 0, explain: "ord(\"Z\") = 90 is less than ord(\"a\") = 97." }}
      challenges={[
        { kind: "choice", prompt: "What is ord(\"a\")?", options: ["97", "65", "1", "122"], answer: 0, explain: "Small letters ‘a’ to ‘z’ are 97 to 122." },
        { kind: "choice", prompt: "Which is True?", options: ["\"Zoo\" < \"ant\"", "\"ant\" < \"Zoo\"", "\"a\" < \"A\"", "\"z\" < \"Z\""], answer: 0, explain: "‘Z’ is 90 and ‘a’ is 97, so any word starting with a capital is smaller than one starting with a small letter." },
        { kind: "choice", prompt: "What is ord(\"Z\")?", options: ["90", "26", "122", "65"], answer: 0, explain: "Capital letters ‘A’ to ‘Z’ are 65 to 90." },
      ]}
    />
  );
}

/* ================================================================= 2. The four statements + names */

const FOUR: [string, string, "<" | "=="][] = [
  ["apple", "banana", "<"],
  ["Zebra", "apple", "<"],
  ["abc", "abcd", "<"],
  ["hello", "Hello", "=="],
];
const FOUR_CODE = 'print("apple" < "banana")\nprint("Zebra" < "apple")\nprint("abc" < "abcd")\nprint("hello" == "Hello")';

function fourFrames(): MFrame<PairState>[] {
  const r = new Run<PairState>({ a: "", b: "", at: -1, done: false });
  FOUR.forEach(([a, b, op], line) => {
    let i = 0;
    const n = Math.min(a.length, b.length);
    while (i < n && a[i] === b[i]) {
      r.step(line, `"${a}" ${op} "${b}": index ${i}: ‘${a[i]}’ and ‘${b[i]}’ are the same, keep going.`, undefined, { a, b, at: i, done: false });
      i++;
    }
    const result = op === "<" ? a < b : a === b;
    r.print([bool(result)]);
    if (i < n) {
      r.step(line, `Index ${i}: ‘${a[i]}’ (${a.codePointAt(i)}) vs ‘${b[i]}’ (${b.codePointAt(i)}) → ${result ? "True" : "False"}.`, op === "==" ? "One different character is enough: the strings are not equal. Case matters." : "The first position where the characters differ decides the result.", { a, b, at: i, done: true });
    } else {
      r.step(line, `All ${n} characters match and "${a}" is shorter → ${result ? "True" : "False"}.`, "If all compared characters are equal, the shorter string is smaller.", { a, b, at: n, done: true });
    }
  });
  return r.frames;
}

const KEYWORDS = ["False", "None", "True", "and", "as", "assert", "break", "class", "continue", "def", "del", "elif", "else", "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try", "while", "with", "yield"];
const BUILTINS = ["list", "str", "sum", "int", "float", "dict", "set", "tuple", "len", "max", "min", "print", "input", "type", "range", "sorted"];

function nameVerdict(name: string): { ok: boolean; text: string } {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return { ok: false, text: /^\d/.test(name) ? "Not allowed: a name must start with a letter or underscore, never a digit." : "Not allowed: use only letters, digits and _." };
  if (KEYWORDS.includes(name)) return { ok: false, text: `Not allowed: ${name} is a Python keyword.` };
  if (BUILTINS.includes(name)) return { ok: false, text: `Avoid: ${name} is a built-in name. Using it hides the built-in.` };
  if (name !== name.toLowerCase()) return { ok: false, text: "Allowed, but use lowercase snake_case (for example total_marks)." };
  if (name.length === 1) return { ok: false, text: "Allowed, but single letters are only for loop counters. Use a meaningful name." };
  return { ok: true, text: "Good: meaningful, lowercase snake_case." };
}

function NameChecker() {
  const [name, setName] = useState("total_marks");
  const verdict = nameVerdict(name.trim());
  return (
    <div className="dz-box" data-proof="names">
      <TryOwn label="Variable-name checker" value={name} onValue={setName} maxLength={24} check={(t) => (t.trim() === "" ? "Type a variable name." : null)} examples={[{ value: "total_marks" }, { value: "2marks" }, { value: "list" }]} />
      <p className={`dz-result is-${verdict.ok ? "ok" : "bad"}`} aria-live="polite">
        <b>{name.trim()}</b> · {verdict.text}
      </p>
    </div>
  );
}

export function StrRulesDemo() {
  const frames = useMemo(() => fourFrames(), []);
  return (
    <MrDemo
      topicId="mrstrcmp"
      conceptId="mr-str-rules"
      title="Who is smaller? The four statements from Set 1 Q2"
      caption="Each statement is compared position by position. Green = same character, amber = the one being compared, red = the first difference. Below, check any variable name against the naming rules."
      idea={{ idea: "Left to right, by ord value: the first position where the characters differ decides. If all compared characters match, the shorter string is smaller.", remember: "Case-sensitive: ‘H’ (72) is not ‘h’ (104)." }}
      code={FOUR_CODE}
      frames={frames}
      runKey="four"
      isDefault
      headline="four comparisons"
      render={(f) => (f.state.at >= 0 ? <StrPair {...f.state} /> : null)}
      controls={<NameChecker />}
      predict={{ question: "What does print(\"abc\" < \"abcd\") show?", options: ["True", "False", "Error"], answer: 0, explain: "All 3 characters match, and the shorter string is smaller." }}
      challenges={[
        { kind: "choice", prompt: "What does print(\"cat\" < \"car\") show?", options: ["False", "True", "Error"], answer: 0, explain: "The first difference is at index 2: ‘t’ (116) > ‘r’ (114), so \"cat\" is not smaller." },
        { kind: "choice", prompt: "Which variable name breaks a rule?", options: ["2marks", "total_marks", "_count", "marks2"], answer: 0, explain: "A name must start with a letter or underscore, never a digit." },
        { kind: "choice", prompt: "Why should you not name a variable sum?", options: ["sum is a built-in name", "sum is too short", "sum has no underscore", "It is not allowed at all"], answer: 0, explain: "Python allows it, but it hides the built-in sum() function." },
      ]}
    />
  );
}

/* ================================================================= 3. Character by character (Set 2 Q2) */

const WALK_CODE = 's1 = input("Enter first string: ")\ns2 = input("Enter second string: ")\nn = min(len(s1), len(s2))\ni = 0\nwhile i < n and ord(s1[i]) == ord(s2[i]):\n    i = i + 1\nif i < n:\n    print("First mismatch at index", i)\n    if ord(s1[i]) > ord(s2[i]):\n        print(s1, "is greater")\n    else:\n        print(s2, "is greater")\nelif len(s1) == len(s2):\n    print("Both strings are equal")\nelse:\n    print("No mismatch in the first", n, "characters")\n    if len(s1) > len(s2):\n        print(s1, "is greater")\n    else:\n        print(s2, "is greater")';

function walkFrames(s1: string, s2: string): MFrame<PairState>[] {
  const r = new Run<PairState>({ a: s1, b: s2, at: -1, done: false });
  r.input("Enter first string: ", s1);
  r.set("s1", str(s1));
  r.step(0, `s1 = "${s1}"`);
  r.input("Enter second string: ", s2);
  r.set("s2", str(s2));
  r.step(1, `s2 = "${s2}"`);
  const n = Math.min(s1.length, s2.length);
  r.set("n", int(n));
  r.step(2, `n = min(${s1.length}, ${s2.length}) = ${n}.`, "Only positions that exist in both strings can be compared, so the loop stops at the shorter length.");
  let i = 0;
  r.set("i", int(0));
  r.step(3, "i = 0: start at the first character.", undefined, { a: s1, b: s2, at: 0, done: false });
  while (i < n && s1[i] === s2[i]) {
    r.step(4, `i = ${i}: ord("${s1[i]}") == ord("${s2[i]}") → ${s1.codePointAt(i)} == ${s2.codePointAt(i)}, same.`, undefined, { a: s1, b: s2, at: i, done: false });
    i++;
    r.set("i", int(i));
    r.step(5, `i = ${i}.`, undefined, { a: s1, b: s2, at: i, done: false });
  }
  if (i < n) {
    r.step(4, `i = ${i}: ord("${s1[i]}") = ${s1.codePointAt(i)} and ord("${s2[i]}") = ${s2.codePointAt(i)} differ: the loop stops.`, undefined, { a: s1, b: s2, at: i, done: true });
    r.print(["First mismatch at index", i]);
    r.step(7, `First mismatch at index ${i}.`, undefined, { a: s1, b: s2, at: i, done: true });
    const g = s1.codePointAt(i)! > s2.codePointAt(i)!;
    r.step(8, `${s1.codePointAt(i)} > ${s2.codePointAt(i)} is ${g ? "True" : "False"}.`, undefined, { a: s1, b: s2, at: i, done: true });
    r.print([g ? s1 : s2, "is greater"]);
    r.step(g ? 9 : 11, `${g ? s1 : s2} is greater.`, "The first position where the characters differ decides.", { a: s1, b: s2, at: i, done: true });
    return r.frames;
  }
  r.step(4, `i = ${n} is not < n = ${n}: the loop ends with no mismatch.`, undefined, { a: s1, b: s2, at: n, done: true });
  r.step(6, `i < n is False.`, undefined, { a: s1, b: s2, at: n, done: true });
  if (s1.length === s2.length) {
    r.print(["Both strings are equal"]);
    r.step([12, 13], "Same length too: both strings are equal.", undefined, { a: s1, b: s2, at: n, done: true });
    return r.frames;
  }
  r.step(12, "The lengths are different.", undefined, { a: s1, b: s2, at: n, done: true });
  r.print(["No mismatch in the first", n, "characters"]);
  r.step(15, `No mismatch in the first ${n} characters.`, undefined, { a: s1, b: s2, at: n, done: true });
  const longer = s1.length > s2.length;
  r.print([longer ? s1 : s2, "is greater"]);
  r.step(longer ? [16, 17] : [16, 19], `${longer ? s1 : s2} is longer, so it is greater.`, "If no position differs, the longer string is greater.", { a: s1, b: s2, at: n, done: true });
  return r.frames;
}

const WALK_CHIPS: [string, string][] = [
  ["apple", "apply"],
  ["hello", "hello"],
  ["abc", "abcd"],
];

export function StrWalkDemo() {
  const [s1, setS1] = useState("apple");
  const [s2, setS2] = useState("apply");
  const frames = useMemo(() => walkFrames(s1, s2), [s1, s2]);
  return (
    <MrDemo
      topicId="mrstrcmp"
      conceptId="mr-str-walk"
      title="Find the first mismatch, one index at a time"
      caption="The Set 2 Q2 program walks both strings with one index i. Matching characters turn green; the first mismatch turns red and decides the greater string. Try equal strings and strings of different lengths too."
      idea={{ idea: "Compare ord values at the same index and stop at the first difference.", remember: "No difference? The longer string is greater; same length means equal." }}
      code={WALK_CODE}
      frames={frames}
      runKey={`${s1}|${s2}`}
      isDefault={s1 === "apple" && s2 === "apply"}
      headline={`s1 = "${s1}", s2 = "${s2}"`}
      render={(f) => <StrPair {...f.state} />}
      controls={
        <>
          <div className="dz-two">
            <TryOwn label="First string" value={s1} onValue={setS1} check={strOk} maxLength={10} />
            <TryOwn label="Second string" value={s2} onValue={setS2} check={strOk} maxLength={10} />
          </div>
          <div className="try-chips" role="group" aria-label="Examples">
            {WALK_CHIPS.map(([a, b]) => (
              <button key={a + b} type="button" className={a === s1 && b === s2 ? "try-chip is-on" : "try-chip"} aria-pressed={a === s1 && b === s2} onClick={() => { setS1(a); setS2(b); }}>
                {a}, {b}
              </button>
            ))}
          </div>
        </>
      }
      predict={{ question: "For apple and apply, where is the first mismatch?", options: ["Index 4", "Index 0", "Index 3", "There is none"], answer: 0, explain: "a, p, p, l all match; at index 4 ‘e’ (101) and ‘y’ (121) differ." }}
      challenges={[
        { kind: "choice", context: "Program: s1 and s2 are compared one character at a time with ord(), for i from 0 up to n = min(len(s1), len(s2)). At the first mismatch it prints \"First mismatch at index\" i, then which string \"is greater\". With no mismatch it prints \"Both strings are equal\" if the lengths match; otherwise \"No mismatch in the first\" n \"characters\", then the longer string \"is greater\".", prompt: "Why does the loop run only up to min(len(s1), len(s2))?", options: ["Only positions that exist in both strings can be compared", "To make it faster", "Because ord() needs it", "To skip the last character"], answer: 0, explain: "Going further would read past the end of the shorter string." },
        { kind: "choice", context: "Program: s1 and s2 are compared one character at a time with ord(), for i from 0 up to n = min(len(s1), len(s2)). At the first mismatch it prints \"First mismatch at index\" i, then which string \"is greater\". With no mismatch it prints \"Both strings are equal\" if the lengths match; otherwise \"No mismatch in the first\" n \"characters\", then the longer string \"is greater\".", prompt: "For s1 = \"abc\" and s2 = \"abcd\", what is printed last?", options: ["abcd is greater", "abc is greater", "Both strings are equal", "First mismatch at index 3"], answer: 0, explain: "No mismatch in the first 3 characters, and abcd is longer." },
        { kind: "choice", context: "Program: s1 and s2 are compared one character at a time with ord(), for i from 0 up to n = min(len(s1), len(s2)). At the first mismatch it prints \"First mismatch at index\" i, then which string \"is greater\". With no mismatch it prints \"Both strings are equal\" if the lengths match; otherwise \"No mismatch in the first\" n \"characters\", then the longer string \"is greater\".", prompt: "Which pair prints “Both strings are equal”?", options: ["hello, hello", "hello, Hello", "abc, abcd", "apple, apply"], answer: 0, explain: "Every character matches and the lengths are the same; case matters for hello vs Hello." },
      ]}
    />
  );
}
