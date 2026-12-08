import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, intCheck, type MFrame, type Tone } from "./mrKit";
import { dict, int, listOf, repr, str, tupleOf, type PyV } from "./mrPy";

type Pairs = [string, number | string][];
const D = (pairs: Pairs): PyV => dict(pairs);
const keyTones = (pairs: Pairs, keys: string[], tone: Tone) => pairs.map(([k]) => (keys.includes(k) ? tone : undefined));

/* ================================================================= 1. What a dictionary is */

const STUDENT: Pairs = [
  ["name", "Ravi"],
  ["age", 18],
  ["city", "Hyderabad"],
];

function basicsFrames(): MFrame<null>[] {
  const r = new Run(null);
  r.set("student", D(STUDENT));
  r.step(0, "student holds 3 key : value pairs, drawn as cards (key → value).", "Each key is unique and immutable; the values can be anything.");
  r.print(["Ravi", 18]);
  r.step(1, 'student["name"] → Ravi and student["age"] → 18.', "A value is read by its key, not by a position.", undefined, { student: { tones: keyTones(STUDENT, ["name", "age"], "look") } });
  r.print([3]);
  r.step(2, "len(student) → 3: the number of pairs.");
  return r.frames;
}

function KeyProbe() {
  const [key, setKey] = useState("city");
  const hit = STUDENT.find(([k]) => k === key);
  return (
    <div className="dz-box" data-proof="probe">
      <TryOwn label='student[ key ]' value={key} onValue={setKey} maxLength={12} check={(t) => (/^[a-z_]{1,12}$/.test(t) ? null : "Type a key in lowercase, like city.")} examples={[{ value: "name" }, { value: "city" }, { value: "grade", label: "grade (missing)" }]} />
      <p className={`dz-result is-${hit ? "ok" : "bad"}`} aria-live="polite">
        student["{key}"] → <b>{hit ? repr(typeof hit[1] === "number" ? int(hit[1]) : str(hit[1])) : `KeyError: '${key}'`}</b>
      </p>
    </div>
  );
}

export function MrDictBasicsDemo() {
  const frames = useMemo(() => basicsFrames(), []);
  return (
    <MrDemo
      topicId="mrdict"
      conceptId="mr-dict-basics"
      title="Key → value cards: read a value by its key"
      caption="The dictionary is a set of cards: key on the left, value on the right. Reading student[key] finds the card with that key. Try a key that isn't there to see the KeyError."
      idea={{ idea: "A dictionary stores key : value pairs; d[key] reads the value.", remember: "A missing key with d[key] → KeyError." }}
      code={'student = {"name": "Ravi", "age": 18, "city": "Hyderabad"}\nprint(student["name"], student["age"])\nprint(len(student))'}
      frames={frames}
      runKey="basics"
      isDefault
      headline="student"
      controls={<KeyProbe />}
      predict={{ context: "student = {\"name\": \"Ravi\", \"age\": 18, \"city\": \"Hyderabad\"}", question: 'What does print(student["name"], student["age"]) show?', options: ["Ravi 18", "'Ravi' 18", "name age", "Ravi, 18"], answer: 0, explain: "print shows a string without quotes and separates values with a space." }}
      challenges={[
        { kind: "choice", context: "student = {\"name\": \"Ravi\", \"age\": 18, \"city\": \"Hyderabad\"}", prompt: "What does len(student) give?", options: ["3", "6", "2", "1"], answer: 0, explain: "len counts the key : value pairs." },
        { kind: "choice", prompt: "Which key type is NOT allowed?", options: ["A list, such as [1, 2]", "A string", "A number", "A tuple"], answer: 0, explain: "Keys must be immutable." },
        { kind: "choice", context: "student = {\"name\": \"Ravi\", \"age\": 18, \"city\": \"Hyderabad\"}", prompt: 'What happens with student["grade"]?', options: ["KeyError: 'grade'", "None", "An empty string", "A new key is added"], answer: 0, explain: "Reading a missing key with d[key] is an error." },
      ]}
    />
  );
}

/* ================================================================= 2. The marks dictionary (Set 1 Q10) */

const MARKS: Pairs = [
  ["Ravi", 78],
  ["Anita", 91],
  ["John", 65],
  ["Sara", 84],
];

const MARKS_CODE = (meena: number, john: number) =>
  `marks = {"Ravi": 78, "Anita": 91, "John": 65, "Sara": 84}\nmarks["Meena"] = ${meena}                 # (a)\nmarks["John"] = ${john}                  # (b)\nmarks.pop("Sara")                   # (c)\nprint(list(marks.keys()))           # (d)\nprint(list(marks.values()))\nprint(list(marks.items()))\ntopper = max(marks, key=marks.get)  # (e)\nprint(topper)`;

function marksFrames(meena: number, john: number): MFrame<null>[] {
  const r = new Run(null);
  const m: Pairs = MARKS.map(([k, v]) => [k, v]);
  const show = (tones?: (Tone | undefined)[]) => r.set("marks", D(m), { tones });
  show();
  r.step(0, "marks has 4 students.");
  m.push(["Meena", meena]);
  show(keyTones(m, ["Meena"], "ok"));
  r.step(1, `(a) "Meena" is a new key, so marks["Meena"] = ${meena} ADDS a card at the end.`, "Dictionaries keep the order in which keys were added.");
  m.find(([k]) => k === "John")![1] = john;
  show(keyTones(m, ["John"], "look"));
  r.step(2, `(b) "John" already exists, so marks["John"] = ${john} UPDATES his value.`, "The same d[key] = value statement adds a new key or updates an existing one.");
  show(keyTones(m, ["Sara"], "bad"));
  r.step(3, '(c) marks.pop("Sara") finds Sara …');
  m.splice(m.findIndex(([k]) => k === "Sara"), 1);
  show();
  r.step(3, "… removes the pair and returns her marks (84).");
  r.print([listOf(m.map(([k]) => k))]);
  r.step(4, "(d) keys(): all the names.");
  r.print([listOf(m.map(([, v]) => v))]);
  r.step(5, "values(): all the marks.");
  r.print([listOf(m.map(([k, v]) => tupleOf([k, v])))]);
  r.step(6, "items(): every (key, value) pair as a tuple.");
  let best = 0;
  m.forEach(([k, v], i) => {
    if ((v as number) > (m[best][1] as number)) best = i;
    r.step(7, `max compares by marks.get: ${k} has ${v}. Best so far: ${m[best][0]} (${m[best][1]}).`, i === 0 ? "key=marks.get tells max to compare the keys by their values, but it still returns a key." : undefined, undefined, { marks: { tones: m.map((_, j) => (j === best ? "ok" : j === i ? "look" : undefined)) } });
  });
  const topper = m[best][0];
  r.set("topper", str(topper), { tone: "ok" });
  r.step(7, `(e) topper = "${topper}".`, undefined, undefined, { marks: { tones: m.map((_, j) => (j === best ? "ok" : undefined)) } });
  r.print([topper]);
  r.step(8, `print(topper) → ${topper}`, undefined, undefined, { marks: { tones: m.map((_, j) => (j === best ? "ok" : undefined)) } });
  return r.frames;
}

export function MrMarksDemo() {
  const [meenaT, setMeena] = useState("72");
  const [johnT, setJohn] = useState("70");
  const meena = Number(meenaT);
  const john = Number(johnT);
  const frames = useMemo(() => marksFrames(meena, john), [meena, john]);
  return (
    <MrDemo
      topicId="mrdict"
      conceptId="mr-dict-marks"
      title="Add, update, pop, list, and find the topper"
      caption="Set 1 Q10 on cards: Meena's card is added (green), John's value changes (amber), Sara's card is removed (red). Then max(marks, key=marks.get) walks the cards and the topper's card glows. Give Meena or John more marks and the topper changes."
      idea={{ idea: "d[key] = value adds a new key or updates an existing one; pop(key) removes one.", remember: "max(marks, key=marks.get) returns the KEY with the highest value." }}
      code={MARKS_CODE(meena, john)}
      frames={frames}
      runKey={`${meena}|${john}`}
      isDefault={meena === 72 && john === 70}
      headline="marks"
      controls={
        <div className="dz-two">
          <TryOwn label="(a) Meena's marks" value={meenaT} onValue={setMeena} inputMode="numeric" maxLength={3} check={intCheck(0, 100, "the marks")} examples={[{ value: "72", label: "72 (exam)" }, { value: "95" }]} />
          <TryOwn label="(b) John's new marks" value={johnT} onValue={setJohn} inputMode="numeric" maxLength={3} check={intCheck(0, 100, "the marks")} examples={[{ value: "70", label: "70 (exam)" }, { value: "99" }]} />
        </div>
      }
      predict={{ context: "marks = {\"Ravi\": 78, \"Anita\": 91, \"John\": 65, \"Sara\": 84}. Steps: marks[\"Meena\"] = 72 → marks[\"John\"] = 70 → marks.pop(\"Sara\") → topper = max(marks, key=marks.get). Each key : value pair is shown as one card.", question: "What does print(topper) show?", options: ["Anita", "91", "Meena", "Sara"], answer: 0, explain: "Anita has the highest marks, 91, and max returns the key." }}
      challenges={[
        { kind: "choice", context: "marks = {\"Ravi\": 78, \"Anita\": 91, \"John\": 65, \"Sara\": 84}. Steps: marks[\"Meena\"] = 72 → marks[\"John\"] = 70 → marks.pop(\"Sara\") → topper = max(marks, key=marks.get). Each key : value pair is shown as one card.", prompt: 'Why does marks["John"] = 70 not add a new card?', options: ["John is already a key, so his value is updated", "Updating is not allowed", "70 is smaller than 65", "It does add a card"], answer: 0, explain: "Keys are unique: assigning to an existing key replaces its value." },
        { kind: "choice", context: "marks = {\"Ravi\": 78, \"Anita\": 91, \"John\": 65, \"Sara\": 84}. Steps: marks[\"Meena\"] = 72 → marks[\"John\"] = 70 → marks.pop(\"Sara\") → topper = max(marks, key=marks.get). Each key : value pair is shown as one card.", prompt: "What does print(list(marks.values())) show after the steps?", options: ["[78, 91, 70, 72]", "[78, 91, 65, 84, 72]", "['Ravi', 'Anita', 'John', 'Meena']", "[78, 91, 70]"], answer: 0, explain: "John is 70 now, Sara is gone and Meena is added at the end." },
        { kind: "choice", context: "marks = {\"Ravi\": 78, \"Anita\": 91, \"John\": 65, \"Sara\": 84}. Steps: marks[\"Meena\"] = 72 → marks[\"John\"] = 70 → marks.pop(\"Sara\") → topper = max(marks, key=marks.get). Each key : value pair is shown as one card.", prompt: "What would max(marks.values()) give instead?", options: ["91", "Anita", "('Anita', 91)", "Meena"], answer: 0, explain: "Without key=…, max over the values returns the highest value, not the name." },
      ]}
    />
  );
}
