import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, type MFrame, type Tone } from "./mrKit";
import { listOf, str } from "./mrPy";

const tones = (n: number, pick: (i: number) => Tone | undefined) => Array.from({ length: n }, (_, i) => pick(i));

/* ================================================================= 1. split() and join() */

function splitFrames(s: string, sep: string, glue: string): MFrame<null>[] {
  const r = new Run(null);
  r.set("s", str(s));
  r.step(0, `s = "${s}"`);
  const parts = s.split(sep);
  r.set("parts", listOf(parts), { tones: tones(parts.length, () => "main") });
  r.step(1, `s.split("${sep}") cuts the string at every "${sep}" → ${parts.length} pieces.`, "The separator itself is removed; each piece becomes one string in the list.");
  r.print([listOf(parts)]);
  r.step(2, "print(parts) shows the list: each word in quotes.");
  const joined = parts.join(glue);
  r.print([joined]);
  r.step(3, `"${glue}".join(parts) puts "${glue}" between the pieces → ${joined}`, "join does the opposite of split: list → one string.");
  const chars = "abc".split("");
  r.set("list(\"abc\")", listOf(chars), { note: "one item per character" });
  r.print([listOf(chars)]);
  r.step(4, "list(\"abc\") makes a list of the characters.");
  return r.frames;
}

const splitOk = (t: string) => (t.length === 0 ? "Type some text." : t.length > 40 ? "Keep it to 40 characters." : !t.includes(",") ? "Use commas between the words, like red,green,blue." : null);

export function MrSplitJoinDemo() {
  const [s, setS] = useState("red,green,blue");
  const [glue, setGlue] = useState(" | ");
  const frames = useMemo(() => splitFrames(s, ",", glue), [s, glue]);
  return (
    <MrDemo
      topicId="mrliststr"
      conceptId="mr-ls-split"
      title="split() cuts a string into a list, join() glues it back"
      caption="Watch the string turn into word cells, then into one string again with a different separator in between. Change the text or the glue."
      idea={{ idea: "split(): string → list of strings. \"sep\".join(list): list → one string with sep between.", remember: "list(\"abc\") → ['a', 'b', 'c']." }}
      code={`s = "${s}"\nparts = s.split(",")\nprint(parts)\nprint("${glue}".join(parts))\nprint(list("abc"))`}
      frames={frames}
      runKey={`${s}|${glue}`}
      isDefault={s === "red,green,blue" && glue === " | "}
      headline={`"${s}"`}
      controls={
        <>
          <TryOwn label="Comma-separated text" value={s} onValue={setS} check={splitOk} maxLength={40} examples={[{ value: "red,green,blue" }, { value: "a,b,c,d" }]} />
          <MrModes label="Glue for join()" value={glue} onChange={setGlue} options={[{ value: " | ", label: '" | "' }, { value: "-", label: '"-"' }, { value: "", label: '""' }]} />
        </>
      }
      predict={{ context: "s = \"red,green,blue\" and parts = s.split(\",\")", question: "What does print(\" | \".join(parts)) show?", options: ["red | green | blue", "['red', 'green', 'blue']", "red,green,blue", "| red | green | blue |"], answer: 0, explain: "join puts \" | \" between the pieces, not at the ends." }}
      challenges={[
        { kind: "choice", prompt: "What does \"a b c\".split() give?", options: ["['a', 'b', 'c']", "['a b c']", "abc", "['a', ' ', 'b', ' ', 'c']"], answer: 0, explain: "With no separator, split() breaks on spaces." },
        { kind: "choice", prompt: "What does \"\".join([\"x\", \"y\"]) give?", options: ["xy", "x y", "['x', 'y']", "x,y"], answer: 0, explain: "An empty separator puts nothing between the strings." },
        { kind: "choice", prompt: "Which one does the opposite of split()?", options: ["join()", "list()", "sort()", "append()"], answer: 0, explain: "join turns a list of strings back into one string." },
      ]}
    />
  );
}

/* ================================================================= 2. Mutable list vs immutable string */

type Which = "fix" | "error";

function mutFrames(which: Which): MFrame<null>[] {
  const r = new Run(null);
  const a = "java".split("");
  r.set("a", listOf(a));
  r.step(0, "a = list(\"java\") → ['j', 'a', 'v', 'a'].");
  a[0] = "J";
  r.set("a", listOf(a), { tones: tones(4, (i) => (i === 0 ? "ok" : undefined)) });
  r.step(1, "a[0] = \"J\" works: the first cell is changed in place.", "Lists are mutable.");
  r.print([listOf(a)]);
  r.step(2, "print(a) → ['J', 'a', 'v', 'a']");
  r.set("s", str("java"));
  r.step(3, "s = \"java\": a string.");
  if (which === "error") {
    r.fail("TypeError: 'str' object does not support item assignment");
    r.step(4, "s[0] = \"J\" fails: a string's characters cannot be changed.", "Strings are immutable. The program stops here.", undefined, { s: { tone: "bad" } });
    return r.frames;
  }
  r.step(4, "s[1:] is \"ava\"; \"J\" + \"ava\" builds a brand-new string.", "Strings are immutable, so we make a new string and point s at it.", undefined, { s: { tone: "look" } });
  r.set("s", str("Java"), { tone: "ok" });
  r.step(4, "s now refers to the new string \"Java\".");
  r.print(["Java"]);
  r.step(5, "print(s) → Java");
  return r.frames;
}

export function MrMutableDemo() {
  const [which, setWhich] = useState<Which>("fix");
  const frames = useMemo(() => mutFrames(which), [which]);
  return (
    <MrDemo
      topicId="mrliststr"
      conceptId="mr-ls-mutable"
      title="Change a list in place; rebuild a string"
      caption={'The list cell changes in place. For the string, choose the right way (build a new string) or the wrong way (s[0] = "J") to see the exact error.'}
      idea={{ idea: "Lists are mutable: items change in place. Strings are immutable: build a new one.", remember: "s[0] = \"J\" → TypeError: 'str' object does not support item assignment." }}
      code={which === "fix" ? 'a = list("java")\na[0] = "J"\nprint(a)\ns = "java"\ns = "J" + s[1:]\nprint(s)' : 'a = list("java")\na[0] = "J"\nprint(a)\ns = "java"\ns[0] = "J"\nprint(s)'}
      frames={frames}
      runKey={which}
      isDefault={which === "fix"}
      headline={'list("java") vs "java"'}
      controls={<MrModes label="For the string" value={which} onChange={setWhich} options={[{ value: "fix", label: 's = "J" + s[1:]' }, { value: "error", label: 's[0] = "J"' }]} />}
      predict={{ context: "s = \"java\"", question: "What does s = \"J\" + s[1:] make s?", options: ["Java", "Jjava", "J", "Error"], answer: 0, explain: "s[1:] is \"ava\", so the new string is \"Java\"." }}
      challenges={[
        { kind: "choice", prompt: "Which statement gives a TypeError?", options: ["s[0] = \"J\" where s is a string", "a[0] = \"J\" where a is a list", "s = \"J\" + s[1:]", "print(s[0])"], answer: 0, explain: "A string's characters cannot be assigned." },
        { kind: "choice", prompt: "What does print(list(\"hi\")) show?", options: ["['h', 'i']", "['hi']", "hi", "('h', 'i')"], answer: 0, explain: "list() of a string makes one item per character." },
        { kind: "choice", prompt: "Why must we build a new string to “change” one?", options: ["Strings are immutable", "Strings are lists", "Strings are too long", "Strings have no indexes"], answer: 0, explain: "Immutable means the existing string can never be changed." },
      ]}
    />
  );
}

/* ================================================================= 3. Sort the words (Set 1 Q5) */

function sortFrames(sentence: string): MFrame<null>[] {
  const r = new Run(null);
  r.input("Enter a sentence: ", sentence);
  r.set("sentence", str(sentence));
  r.step(0, `sentence = "${sentence}"`);
  const words = sentence.split(/\s+/).filter(Boolean);
  r.set("words", listOf(words), { tones: tones(words.length, () => "main") });
  r.step(1, `split() breaks it at spaces → ${words.length} word cards.`);
  const sorted = [...words].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
  r.set("words", listOf(sorted), { tones: tones(sorted.length, () => "ok") });
  r.step(2, "words.sort() puts the words in alphabetical order, in the same list.", "Strings are compared by ord values, so capital letters come before small letters.");
  r.print([listOf(sorted)]);
  r.step(3, "print(words) shows the sorted list.");
  r.print([sorted.join("-")]);
  r.step(4, `"-".join(words) → ${sorted.join("-")}`, "join puts a hyphen between the words, not at the ends.");
  return r.frames;
}

const sentOk = (t: string) => (t.trim() === "" ? "Type a sentence." : t.length > 40 ? "Keep it to 40 characters." : t.trim().split(/\s+/).length > 7 ? "Use 7 words or fewer." : null);

export function MrSortWordsDemo() {
  const [s, setS] = useState("python is fun");
  const frames = useMemo(() => sortFrames(s.trim()), [s]);
  return (
    <MrDemo
      topicId="mrliststr"
      conceptId="mr-ls-sort"
      title="Sentence → word cards → sorted → joined with hyphens"
      caption="The Set 1 Q5 program: split the sentence into a list of words, sort the list, print it, then join the sorted words with “-”. Type your own sentence."
      idea={{ idea: "split() gives a list of words, sort() orders them, \"-\".join() makes one string.", remember: "python is fun → ['fun', 'is', 'python'] → fun-is-python." }}
      code={'sentence = input("Enter a sentence: ")\nwords = sentence.split()\nwords.sort()\nprint(words)\nprint("-".join(words))'}
      frames={frames}
      runKey={s}
      isDefault={s === "python is fun"}
      headline={`input: ${s.trim()}`}
      controls={<TryOwn label="Sentence" value={s} onValue={setS} check={sentOk} maxLength={40} examples={[{ value: "python is fun", label: "python is fun (exam)" }, { value: "the cat sat on a mat" }, { value: "Zebra and apple" }]} />}
      predict={{ context: "Program: sentence = input() → words = sentence.split() → words.sort() → print(words) → print(\"-\".join(words)). The user types: python is fun", question: "For python is fun, what is the last line printed?", options: ["fun-is-python", "python-is-fun", "['fun', 'is', 'python']", "fun is python"], answer: 0, explain: "The sorted words are joined with hyphens." }}
      challenges={[
        { kind: "choice", prompt: "What does words.sort() return to the program?", options: ["Nothing: it changes the list itself", "A new sorted list", "The first word", "A string"], answer: 0, explain: "sort() sorts in place; sorted(words) would return a new list." },
        { kind: "choice", context: "The user types the sentence: Zebra and apple. It is split into the words Zebra, and, apple, which are then sorted with words.sort().", prompt: "For Zebra and apple, which word comes first after sorting?", options: ["Zebra", "and", "apple", "They stay in order"], answer: 0, explain: "‘Z’ (90) is smaller than ‘a’ (97)." },
        { kind: "choice", prompt: "Which line joins the words with a hyphen?", options: ["print(\"-\".join(words))", "print(words.join(\"-\"))", "print(\"-\".split(words))", "print(words + \"-\")"], answer: 0, explain: "join is called on the separator string, with the list as the argument." },
      ]}
    />
  );
}
