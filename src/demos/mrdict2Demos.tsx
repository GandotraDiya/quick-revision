import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, type MFrame, type Tone } from "./mrKit";
import { NONE, dict, int, listOf, str, tupleOf } from "./mrPy";

type Pairs = [string, number][];
const keyTones = (pairs: Pairs, keys: string[], tone: Tone) => pairs.map(([k]) => (keys.includes(k) ? tone : undefined));

/* ================================================================= 1. The six methods */

const METHODS_CODE = 'd = {"a": 1, "b": 2}\nprint(d.get("a"), d.get("z"), d.get("z", 0))\nd.update({"b": 20, "c": 3})\nprint(list(d.keys()), list(d.values()))\nprint(d.pop("a"), d)\nprint(list(d.items()))';

function methodsFrames(): MFrame<null>[] {
  const r = new Run(null);
  const d: Pairs = [
    ["a", 1],
    ["b", 2],
  ];
  const show = (tones?: (Tone | undefined)[]) => r.set("d", dict(d), { tones });
  show();
  r.step(0, 'd = {"a": 1, "b": 2}');
  r.step(1, 'd.get("a") → 1: the key exists.', undefined, undefined, { d: { tones: keyTones(d, ["a"], "ok") } });
  r.step(1, 'd.get("z") → None: no "z", but no error either.', "get() never stops the program: a missing key gives None …");
  r.print([1, NONE, 0]);
  r.step(1, 'd.get("z", 0) → 0: the default you gave.', "… or the default you pass as the second argument.");
  d[1][1] = 20;
  d.push(["c", 3]);
  show([undefined, "look", "ok"]);
  r.step(2, 'update({"b": 20, "c": 3}): b is overwritten (amber), c is added (green).', "update adds new keys and overwrites keys that already exist.");
  show();
  r.print([listOf(d.map(([k]) => k)), listOf(d.map(([, v]) => v))]);
  r.step(3, "keys() and values(): all the keys, all the values.");
  show(keyTones(d, ["a"], "bad"));
  r.step(4, 'd.pop("a") removes "a" …');
  d.shift();
  show();
  r.print([1, dict(d)]);
  r.step(4, "… and returns its value 1. print then shows the dictionary without a.", "The arguments of print are worked out left to right, so d is printed after the pop.");
  r.print([listOf(d.map(([k, v]) => tupleOf([k, v])))]);
  r.step(5, "items(): every (key, value) pair as a tuple.");
  return r.frames;
}

type Probe = "index" | "get" | "default";

function MethodProbe() {
  const [key, setKey] = useState("z");
  const [how, setHow] = useState<Probe>("index");
  const d = { a: 1, b: 2 } as Record<string, number>;
  const has = key in d;
  const result = how === "index" ? (has ? String(d[key]) : `KeyError: '${key}'`) : how === "get" ? (has ? String(d[key]) : "None") : has ? String(d[key]) : "0";
  const bad = how === "index" && !has;
  return (
    <div className="dz-box" data-proof="probe">
      <p className="dz-label">Try it on d = {"{'a': 1, 'b': 2}"}</p>
      <MrModes label="Read with" value={how} onChange={setHow} options={[{ value: "index", label: `d["${key}"]` }, { value: "get", label: `d.get("${key}")` }, { value: "default", label: `d.get("${key}", 0)` }]} />
      <TryOwn label="Key" value={key} onValue={setKey} maxLength={6} check={(t) => (/^[a-z]{1,6}$/.test(t) ? null : "Type a lowercase key, like z.")} examples={[{ value: "a" }, { value: "z", label: "z (missing)" }]} />
      <p className={`dz-result is-${bad ? "bad" : "ok"}`} aria-live="polite">
        → <b>{result}</b>
        {bad ? " · the program stops here" : !has ? " · no error: the program continues" : ""}
      </p>
    </div>
  );
}

export function MrDictMethodsDemo() {
  const frames = useMemo(() => methodsFrames(), []);
  return (
    <MrDemo
      topicId="mrdict2"
      conceptId="mr-d2-methods"
      title="Six dictionary methods on one small dictionary"
      caption="Step through get, update, keys, values, pop and items on d. Cards that are read turn green, overwritten values amber, removed cards red. Below, compare d[key] with get() on a missing key."
      idea={{ idea: "get, keys, values and items read; update and pop change the dictionary.", remember: 'd["z"] → KeyError, but d.get("z", 0) → 0.' }}
      code={METHODS_CODE}
      frames={frames}
      runKey="methods"
      isDefault
      headline={'d = {"a": 1, "b": 2}'}
      controls={<MethodProbe />}
      predict={{ context: "d = {\"a\": 1, \"b\": 2}", question: 'What does print(d.get("a"), d.get("z"), d.get("z", 0)) show?', options: ["1 None 0", "1 KeyError 0", "1 0 0", "a None 0"], answer: 0, explain: "get returns the value, None for a missing key, or the default you give." }}
      challenges={[
        { kind: "choice", prompt: 'What does d.pop("a") return when d = {"a": 1, "b": 20}?', options: ["1", "'a'", "None", "{'b': 20}"], answer: 0, explain: "pop removes the key and returns its value." },
        { kind: "choice", prompt: "Which method adds or overwrites keys from another dictionary?", options: ["update()", "get()", "items()", "pop()"], answer: 0, explain: "update(other) adds new keys and overwrites existing ones." },
        { kind: "choice", prompt: "What does list(d.items()) give for {'b': 20, 'c': 3}?", options: ["[('b', 20), ('c', 3)]", "['b', 'c']", "[20, 3]", "[['b', 20], ['c', 3]]"], answer: 0, explain: "items() gives (key, value) tuples." },
      ]}
    />
  );
}

/* ================================================================= 2. get() vs d[key], loop with items() */

type Read = "get" | "index";

function getFrames(key: string, read: Read): MFrame<null>[] {
  const r = new Run(null);
  const price: Pairs = [
    ["pen", 10],
    ["book", 50],
  ];
  r.set("price", dict(price));
  r.step(0, 'price = {"pen": 10, "book": 50}');
  const hit = price.find(([k]) => k === key);
  if (read === "index" && !hit) {
    r.fail(`KeyError: '${key}'`);
    r.step(1, `price["${key}"]: there is no "${key}" card → KeyError.`, "d[key] stops the program. The loop below never runs.", undefined, { price: { tone: "bad" } });
    return r.frames;
  }
  const value = hit ? hit[1] : "not available";
  r.print([value]);
  r.step(1, hit ? `"${key}" exists → ${hit[1]}.` : `"${key}" is missing → get() returns the default "not available".`, hit ? undefined : "No error: the program continues to the loop.", undefined, { price: { tones: hit ? keyTones(price, [key], "ok") : undefined } });
  price.forEach(([k, v], i) => {
    r.set("item", str(k), { tone: "alt" });
    r.set("cost", int(v), { tone: "alt" });
    r.step(2, `items() gives the pair ("${k}", ${v}); it is unpacked into item and cost.`, i === 0 ? "items() gives each key and value together: the easiest way to loop." : undefined, undefined, { price: { tones: price.map((_, j) => (j === i ? "look" : undefined)) } });
    r.print([k, "costs", v]);
    r.step(3, `${k} costs ${v}`);
  });
  return r.frames;
}

export function MrDictGetDemo() {
  const [key, setKey] = useState("bag");
  const [read, setRead] = useState<Read>("get");
  const frames = useMemo(() => getFrames(key, read), [key, read]);
  const line1 = read === "get" ? `print(price.get("${key}", "not available"))` : `print(price["${key}"])`;
  return (
    <MrDemo
      topicId="mrdict2"
      conceptId="mr-d2-get"
      title="A missing key: get() carries on, d[key] stops"
      caption={'Look up a key that isn\'t in the price list. With get() you get the default and the loop still runs; with price["bag"] the program stops with a KeyError and nothing else is printed. Then items() walks the cards one pair at a time.'}
      idea={{ idea: "d.get(key) returns None or a default when the key is missing; d[key] raises KeyError.", remember: "for item, cost in price.items(): gives key and value together." }}
      code={`price = {"pen": 10, "book": 50}\n${line1}\nfor item, cost in price.items():\n    print(item, "costs", cost)`}
      frames={frames}
      runKey={`${key}|${read}`}
      isDefault={key === "bag" && read === "get"}
      headline={read === "get" ? `price.get("${key}", …)` : `price["${key}"]`}
      controls={
        <>
          <MrModes label="Read with" value={read} onChange={setRead} options={[{ value: "get", label: "get(key, default)" }, { value: "index", label: "price[key]" }]} />
          <TryOwn label="Key" value={key} onValue={setKey} maxLength={8} check={(t) => (/^[a-z]{1,8}$/.test(t) ? null : "Type a lowercase word, like bag.")} examples={[{ value: "bag", label: "bag (exam)" }, { value: "pen" }]} />
        </>
      }
      predict={{ context: "price = {\"pen\": 10, \"book\": 50}. Loop: for item, cost in price.items(): print(item, \"costs\", cost)", question: 'What does print(price.get("bag", "not available")) show?', options: ["not available", "None", "KeyError: 'bag'", "0"], answer: 0, explain: "bag is missing, so get returns the default you gave." }}
      challenges={[
        { kind: "choice", context: "price = {\"pen\": 10, \"book\": 50}. Loop: for item, cost in price.items(): print(item, \"costs\", cost)", prompt: 'What happens with print(price["bag"])?', options: ["KeyError: 'bag' and the program stops", "It prints None", "It prints not available", "It adds bag"], answer: 0, explain: "d[key] raises KeyError for a missing key." },
        { kind: "choice", context: "price = {\"pen\": 10, \"book\": 50}. Loop: for item, cost in price.items(): print(item, \"costs\", cost)", prompt: "What is printed first by the loop?", options: ["pen costs 10", "book costs 50", "pen 10", "('pen', 10)"], answer: 0, explain: "Dictionaries keep insertion order, and print joins the three values with spaces." },
        { kind: "choice", context: "price = {\"pen\": 10, \"book\": 50}. Loop: for item, cost in price.items(): print(item, \"costs\", cost)", prompt: 'What does price.get("bag") return (no default)?', options: ["None", "not available", "0", "KeyError"], answer: 0, explain: "Without a default, get returns None." },
      ]}
    />
  );
}
