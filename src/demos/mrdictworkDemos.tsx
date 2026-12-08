import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, type MFrame } from "./mrKit";
import { dict, int, listOf, str } from "./mrPy";

/* ------------------------------------------------------------------ shared: count items into a dictionary */

/** The items still to come, with the one being counted now in amber. */
function Queue({ items, at, label }: { items: string[]; at: number; label: string }) {
  return (
    <div className="dz-box is-main" data-proof="queue">
      <p className="dz-label">{label}</p>
      <ol className="mr-cells" aria-label={`${label}: item ${at + 1} of ${items.length}`}>
        {items.map((x, i) => (
          <li key={i} className={`mr-cell is-${i === at ? "look" : i < at ? "faint" : "plain"}`}>
            <b>{x}</b>
            <small>{i}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}

type QState = { at: number };

/** Steps for d[k] = d.get(k, 0) + 1 over items. `name` is the dictionary, `loopVar` the loop variable. */
function countSteps(r: Run<QState>, items: string[], name: string, loopVar: string, lines: { loop: number; body: number }) {
  const d: [string, number][] = [];
  r.set(name, dict([]));
  items.forEach((x, i) => {
    r.set(loopVar, str(x), { tone: "alt" });
    r.step(lines.loop, `${loopVar} = "${x}"`, undefined, { at: i });
    const at = d.findIndex(([k]) => k === x);
    const old = at >= 0 ? d[at][1] : 0;
    r.step(lines.body, `${name}.get("${x}", 0) → ${old}${at < 0 ? ` (first time "${x}" is seen)` : ""}.`, at < 0 ? "get returns the default 0 for a key that is not there yet; d[key] would give a KeyError." : undefined, { at: i }, { [name]: { tones: d.map(([k]) => (k === x ? "look" : undefined)) } });
    if (at >= 0) d[at][1] = old + 1;
    else d.push([x, 1]);
    r.set(name, dict(d.map(([k, v]) => [k, v])), { tones: d.map(([k]) => (k === x ? "ok" : undefined)) });
    r.step(lines.body, `${old} + 1 = ${old + 1} is stored back: ${name}["${x}"] = ${old + 1}.`, undefined, { at: i });
  });
  r.set(name, dict(d.map(([k, v]) => [k, v])));
  r.del(loopVar);
  return d;
}

/* ================================================================= 1. Letters in a word */

function lettersFrames(word: string): MFrame<QState>[] {
  const r = new Run<QState>({ at: -1 });
  const d = countSteps(r, word.split(""), "count", "ch", { loop: 1, body: 2 });
  r.print([dict(d.map(([k, v]) => [k, v]))]);
  r.step(3, `print(count) → every letter with how many times it appears.`, "The keys keep the order in which each letter was first seen.", { at: word.length });
  return r.frames;
}

export function MrCountLettersDemo() {
  const [word, setWord] = useState("banana");
  const frames = useMemo(() => lettersFrames(word), [word]);
  return (
    <MrDemo
      topicId="mrdictwork"
      conceptId="mr-dw-count"
      title="Count the letters: d[k] = d.get(k, 0) + 1"
      caption="The letters of the word go past one at a time (amber). get(k, 0) reads the current count, or 0 for a new letter; adding 1 and storing it back makes that card tick up."
      idea={{ idea: "get(k, 0) returns the current count, or 0 the first time; add 1 and store it back.", remember: '"banana" → {\'b\': 1, \'a\': 3, \'n\': 2}.' }}
      code={`count = {}\nfor ch in "${word}":\n    count[ch] = count.get(ch, 0) + 1\nprint(count)`}
      frames={frames}
      runKey={word}
      isDefault={word === "banana"}
      headline={`"${word}"`}
      render={(f) => <Queue items={word.split("")} at={f.state.at} label="Letters" />}
      controls={<TryOwn label="Word" value={word} onValue={setWord} maxLength={10} check={(t) => (/^[a-z]{1,10}$/.test(t) ? null : "Use one lowercase word, up to 10 letters.")} examples={[{ value: "banana", label: "banana (exam)" }, { value: "pepper" }, { value: "letter" }]} />}
      predict={{ context: "Program: count = {} → for ch in word: count[ch] = count.get(ch, 0) + 1 → print(count)", question: 'What does print(count) show for "banana"?', options: ["{'b': 1, 'a': 3, 'n': 2}", "{'a': 3, 'n': 2, 'b': 1}", "{'b': 1, 'a': 1, 'n': 1}", "{'banana': 6}"], answer: 0, explain: "a appears 3 times, n twice, b once; keys keep the order first seen." }}
      challenges={[
        { kind: "choice", prompt: "What does count.get(\"z\", 0) give when z is not a key?", options: ["0", "None", "KeyError", "1"], answer: 0, explain: "The second argument is the default returned for a missing key." },
        { kind: "choice", prompt: "What would count[ch] = count[ch] + 1 do the first time a letter is seen?", options: ["KeyError", "Set it to 1", "Set it to 0", "Nothing"], answer: 0, explain: "The letter is not a key yet, so reading count[ch] fails." },
        { kind: "choice", context: "Program: count = {} → for ch in word: count[ch] = count.get(ch, 0) + 1 → print(count)", prompt: 'How many keys does the count for "letter" have?', options: ["4", "6", "5", "3"], answer: 0, explain: "l, e, t, r: four different letters." },
      ]}
    />
  );
}

/* ================================================================= 2. Word frequency (Set 2 Q10) */

const WORDS_CODE = 'sentence = input("Enter a sentence: ")\nfreq = {}\nfor word in sentence.split():\n    freq[word] = freq.get(word, 0) + 1\nfor word, count in freq.items():\n    print(word, ":", count)';

function wordsFrames(sentence: string): MFrame<QState>[] {
  const r = new Run<QState>({ at: -1 });
  const words = sentence.split(/\s+/).filter(Boolean);
  r.input("Enter a sentence: ", sentence);
  r.set("sentence", str(sentence));
  r.step(0, `sentence = "${sentence}"`, undefined, { at: -1 });
  r.set("(words)", listOf(words), { note: "sentence.split()" });
  r.step(1, `freq = {}; split() gives ${words.length} words.`, undefined, { at: -1 });
  r.del("(words)");
  const d = countSteps(r, words, "freq", "word", { loop: 2, body: 3 });
  d.forEach(([k, v], i) => {
    r.set("word", str(k), { tone: "alt" });
    r.set("count", int(v), { tone: "alt" });
    r.print([k, ":", v]);
    r.step([4, 5], `items() gives ("${k}", ${v}) → ${k} : ${v}`, i === 0 ? "items() gives each word with its count, in the order the words were first seen." : undefined, { at: words.length }, { freq: { tones: d.map((_, j) => (j === i ? "look" : undefined)) } });
  });
  return r.frames;
}

const sentOk = (t: string) => (t.trim() === "" ? "Type a sentence." : !/^[a-z ]+$/.test(t) ? "Use lowercase words and spaces." : t.trim().split(/\s+/).length > 8 ? "Use 8 words or fewer." : null);

export function MrWordFreqDemo() {
  const [s, setS] = useState("the cat and the hat");
  const sentence = s.trim();
  const frames = useMemo(() => wordsFrames(sentence), [sentence]);
  return (
    <MrDemo
      topicId="mrdictwork"
      conceptId="mr-dw-words"
      title="Word frequency: words fly into the dictionary"
      caption="The Set 2 Q10 program. Each word from split() is counted with freq.get(word, 0) + 1: a new word gets a new card, a repeated word makes its card tick up. Then items() prints every word with its count."
      idea={{ idea: "split() into words, count each with get(word, 0) + 1, print with items().", remember: "the cat and the hat → the : 2, cat : 1, and : 1, hat : 1." }}
      code={WORDS_CODE}
      frames={frames}
      runKey={sentence}
      isDefault={sentence === "the cat and the hat"}
      headline={`"${sentence}"`}
      render={(f) => <Queue items={sentence.split(/\s+/).filter(Boolean)} at={f.state.at} label="Words from split()" />}
      controls={<TryOwn label="Sentence" value={s} onValue={setS} maxLength={48} check={sentOk} examples={[{ value: "the cat and the hat", label: "the cat and the hat (exam)" }, { value: "to be or not to be" }]} />}
      predict={{ context: "Program: freq = {} → for word in sentence.split(): freq[word] = freq.get(word, 0) + 1 → for word, count in freq.items(): print(word, \":\", count)", question: "What is the first line printed for the cat and the hat?", options: ["the : 2", "the : 1", "cat : 1", "the: 2"], answer: 0, explain: "the appears twice and was seen first; print puts a space on each side of the colon." }}
      challenges={[
        { kind: "choice", prompt: "Which line does the counting?", options: ["freq[word] = freq.get(word, 0) + 1", "freq = {}", "for word in sentence.split():", "print(word, \":\", count)"], answer: 0, explain: "get gives the current count (0 if new) and 1 is added." },
        { kind: "choice", context: "Program: freq = {} → for word in sentence.split(): freq[word] = freq.get(word, 0) + 1 → for word, count in freq.items(): print(word, \":\", count)", prompt: "For to be or not to be, what is freq[\"to\"]?", options: ["2", "1", "3", "0"], answer: 0, explain: "to appears twice." },
        { kind: "choice", prompt: "What does print(\"hat\", \":\", 1) show?", options: ["hat : 1", "hat: 1", "hat:1", "('hat', 1)"], answer: 0, explain: "print separates its three values with spaces." },
      ]}
    />
  );
}
