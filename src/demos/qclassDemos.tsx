import "../styles/q-qclass.css";
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { DemoFrame } from "../components/DemoControls";
import type { TopicId } from "../types";
import { PracticeDock, PredictHint, PromptPanel, type Challenge, type PredictSpec } from "./genaiPractice";
import { QBar, QChips, QIdea, QResult, divisors, factorStr, factorise, gcd, pw, wholeCheck, toInt } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer, type StepState } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

/* =================================================================== decimal expansions */

type Kind = "term" | "rep" | "irr";
/** The long division behind a rational card: p ÷ q, the remainders met in order, and the remainder it ended on (0 = stops). */
type Div = { p: number; q: number; rems: number[]; end: number };
type NumCard = { id: string; label: string; kind: Kind; int: string; pre: string; rep: string; note: string; div?: Div };

/** The one idea behind every concept in this topic. */
const IDEA = "every class here is a division test: divide, and look at what is left over";

/**
 * Long division p ÷ q: whole part, the digits before the repeat, and the repeating block.
 * It always stops: a remainder is one of 0 … q − 1, so within q steps it is either 0 (the decimal
 * terminates) or a remainder we have already seen (from there the digits repeat). No digit cap,
 * which used to cut long blocks such as 8/8134 short and mislabel them as terminating.
 */
function longDivision(p: number, q: number) {
  const int = Math.floor(p / q);
  let r = p % q;
  const seen = new Map<number, number>();
  let digits = "";
  while (r !== 0 && !seen.has(r)) {
    seen.set(r, digits.length);
    r *= 10;
    digits += String(Math.floor(r / q));
    r %= q;
  }
  const div: Div = { p, q, rems: [...seen.keys()], end: r };
  if (r === 0) return { int: String(int), pre: digits, rep: "", div };
  const start = seen.get(r) as number;
  return { int: String(int), pre: digits.slice(0, start), rep: digits.slice(start), div };
}

/** Longest stretch of digits drawn before "…": very long blocks are shown in part, but still called repeating. */
const SHOW = 24;

function fractionCard(id: string, label: string, p: number, q: number, note: string): NumCard {
  const d = longDivision(p, q);
  return { id, label, kind: d.rep ? "rep" : "term", ...d, note };
}

function decimalCard(id: string, label: string, text: string, note: string): NumCard {
  const [int, pre = ""] = text.split(".");
  // 0.36 = 36 ÷ 100 and 4.5 = 45 ÷ 10: a terminating decimal is a fraction over a power of 10.
  const div = longDivision(Number(int + pre), 10 ** pre.length).div;
  return { id, label, kind: "term", int, pre, rep: "", note, div };
}

function irrationalCard(id: string, label: string, value: number, note: string): NumCard {
  const [int, pre] = value.toFixed(8).split(".");
  return { id, label, kind: "irr", int, pre, rep: "", note };
}

function rootCard(id: string, n: number, note?: string): NumCard {
  const s = Math.round(Math.sqrt(n));
  if (s * s === n) return { id, label: `√${n}`, kind: "term", int: String(s), pre: "", rep: "", note: note ?? `√${n} = ${s} = ${s}/1, so it is rational.`, div: { p: s, q: 1, rems: [], end: 0 } };
  return irrationalCard(id, `√${n}`, Math.sqrt(n), note ?? `${n} is not a perfect square, so √${n} never ends and never repeats.`);
}

const C = {
  c036: decimalCard("c036", "0.36", "0.36", "0.36 is a terminating decimal, so it is rational."),
  c59: fractionCard("c59", "5/9", 5, 9, "5/9 = 0.555… repeats, so it is rational."),
  sqrt11: rootCard("sqrt11", 11, "√11 is irrational, because 11 is not a perfect square, so its decimal never ends and never repeats."),
  c45: decimalCard("c45", "4.5", "4.5", "4.5 is a terminating decimal, so it is rational."),
  sqrt16: rootCard("sqrt16", 16, "√16 = 4 = 4/1, so it is rational."),
  sqrt20: rootCard("sqrt20", 20, "√20 = 2√5, which is irrational, because 20 is not a perfect square."),
  c227: fractionCard("c227", "22/7", 22, 7, "22/7 is rational, because it is a ratio of integers (it is only an approximation of π)."),
  pi: irrationalCard("pi", "π", Math.PI, "π is irrational, because its decimal never ends or repeats."),
  c34: fractionCard("c34", "3/4", 3, 4, "3/4 = 0.75 terminates, so it is rational."),
  c511: fractionCard("c511", "0.4545…", 5, 11, "0.4545… = 5/11 repeats (block 45), so it is rational."),
};

/** The decimal expansion, digit by digit: a terminating decimal stops, a repeating block is highlighted, an irrational one keeps going. */
function Expansion({ card, run }: { card: NumCard; run: number }) {
  const chars: { ch: string; cls?: string }[] = [...card.int.split("").map((ch) => ({ ch }))];
  if (card.pre || card.rep) chars.push({ ch: "." });
  const pre = card.pre.length > SHOW ? card.pre.slice(0, SHOW) : card.pre;
  for (const ch of pre) chars.push({ ch, cls: card.kind === "irr" ? "is-irr" : undefined });
  const longBlock = card.rep.length > 12;
  const times = !card.rep || card.pre.length > SHOW ? 0 : longBlock ? 1 : Math.max(2, Math.ceil(6 / card.rep.length));
  const block = longBlock ? card.rep.slice(0, Math.max(6, SHOW - pre.length)) : card.rep;
  for (let t = 0; t < times; t++) for (const ch of block) chars.push({ ch, cls: t === 0 ? "is-block" : "is-again" });
  const tail =
    card.kind === "term"
      ? "stops"
      : card.kind === "rep"
        ? longBlock
          ? `repeats a ${card.rep.length}-digit block`
          : `repeats “${card.rep}”`
        : "never ends, never repeats";
  return (
    <div className={`qc-exp is-${card.kind}`} key={`${card.id}-${run}`} data-proof="expansion">
      <span className="qc-exp-label">{card.label} =</span>
      <span className="qc-exp-digits" aria-label={`${card.label} = ${card.int}${card.pre || card.rep ? "." : ""}${pre}${card.rep ? (longBlock ? `${block}…, a ${card.rep.length}-digit block that repeats` : `${card.rep}${card.rep}…`) : card.kind === "irr" ? "…" : ""}`}>
        {chars.map((c, i) => (
          <span key={i} className={c.cls} style={{ animationDelay: `${Math.min(i, 14) * 35}ms` }} aria-hidden="true">
            {c.ch}
          </span>
        ))}
        {card.kind === "term" ? (
          <b className="qc-stop" aria-hidden="true">■</b>
        ) : (
          <span className="qc-dots" aria-hidden="true">…</span>
        )}
      </span>
      <small className={`qc-exp-tag is-${card.kind}`}>{tail}</small>
    </div>
  );
}

/**
 * WHY a fraction must stop or repeat: the remainders of p ÷ q, in order. They can only be 0 … q − 1, so the
 * division either reaches 0 (stops) or meets an old remainder (from there the same digits come again).
 */
function RemainderTrail({ card }: { card: NumCard }) {
  if (card.kind === "irr")
    return (
      <div className="qcl-trail is-irr" data-proof="remainders">
        <p className="qcl-trail-head">No p ÷ q here</p>
        <p className="qa-note">{card.label} cannot be written as whole number ÷ whole number, so there is no list of remainders that must run out or come back. Its digits never settle into a block.</p>
      </div>
    );
  const d = card.div;
  if (!d) return null;
  const stops = d.end === 0;
  const loopFrom = stops ? -1 : d.rems.indexOf(d.end);
  const MAX = 10;
  const idx = d.rems.length > MAX ? [...Array.from({ length: MAX - 2 }, (_, i) => i), -1, d.rems.length - 1] : d.rems.map((_, i) => i);
  const items: { text: ReactNode; key: string | number; tone: string }[] = idx.map((i) =>
    i === -1
      ? { text: "…", key: "gap", tone: "faint" }
      : { text: d.rems[i], key: i, tone: i >= loopFrom && loopFrom >= 0 ? (i === loopFrom ? "look" : "alt") : "main" },
  );
  items.push(stops ? { text: <>0 <small>stop</small></>, key: "end", tone: "ok" } : { text: <>↻ {d.end}</>, key: "end", tone: "look" });
  return (
    <div className="qcl-trail" data-proof="remainders">
      <p className="qcl-trail-head">
        Long division {card.label !== `${d.p}/${d.q}` ? `${card.label} = ` : ""}
        {d.p} ÷ {d.q}: what is left over at each step
      </p>
      <QChips label={`Remainders of ${d.p} ÷ ${d.q}`} items={items} />
      <p className="qa-note">
        {stops
          ? d.rems.length === 0
            ? `${d.p} ÷ ${d.q} leaves remainder 0 at once: nothing left over, so it stops.`
            : `Remainder 0 after ${d.rems.length} step${d.rems.length > 1 ? "s" : ""}: nothing left to divide, so the decimal stops.`
          : `Remainder ${d.end} comes back after ${d.rems.length - loopFrom} step${d.rems.length - loopFrom > 1 ? "s" : ""}. Only ${d.q} remainders (0 to ${d.q - 1}) exist, so one must come back, and from there the same digits repeat.`}
      </p>
    </div>
  );
}

/* =================================================================== 1. Number sorter (concepts: rational, decimals) */

type Bin = { id: string; label: string; note: string };

function parseNumber(text: string): NumCard | null {
  const t = text.trim().replace(/\s+/g, " ");
  let m = /^(\d{1,5}) ?\/ ?(\d{1,5})$/.exec(t);
  if (m && Number(m[2]) > 0) return fractionCard("own", `${Number(m[1])}/${Number(m[2])}`, Number(m[1]), Number(m[2]), "");
  m = /^(?:√|sqrt ?\(? ?|root ?)(\d{1,4})\)?$/i.exec(t);
  if (m) return rootCard("own", Number(m[1]));
  if (/^(π|pi)$/i.test(t)) return C.pi;
  m = /^(\d{1,6})(?:\.(\d{1,6}))?$/.exec(t);
  if (m) return decimalCard("own", t, t, "");
  return null;
}

function numberProblem(text: string): string | null {
  const t = text.trim();
  if (!t) return "Type a number like 5/9, sqrt 20, 4.5 or pi.";
  const f = /^(\d+) ?\/ ?(\d+)$/.exec(t);
  if (f && (f[1].length > 5 || f[2].length > 5)) return "Keep p and q to 5 digits or fewer, like 8/8134.";
  if (f && Number(f[2]) === 0) return "q cannot be 0 in p/q. Try 5/9.";
  return parseNumber(t) ? null : "Write it like 5/9, sqrt 20 (for √20), 4.5 or pi.";
}

function ownNote(card: NumCard) {
  if (card.note) return card.note;
  if (card.kind === "irr") return `${card.label} never ends and never repeats, so it is irrational.`;
  if (card.kind === "rep")
    return card.rep.length > 12
      ? `${card.label} repeats a ${card.rep.length}-digit block. Long division can only leave remainders 0 to q − 1, so a remainder must come back and the digits repeat. It is rational.`
      : `${card.label} repeats the block “${card.rep}”, so it is rational.`;
  return `${card.label} stops, so it is rational.`;
}

function SorterView({
  conceptId,
  title,
  caption,
  cards,
  bins,
  answer,
  predict,
  challenges,
  here,
}: {
  conceptId: string;
  title: string;
  caption: string;
  here: string;
  cards: NumCard[];
  bins: Bin[];
  answer: (card: NumCard) => string;
  predict: PredictSpec;
  challenges: Challenge[];
}) {
  const steps = useStepPlayer(cards.length + 1, "first", 800);
  const [manual, setManual] = useState<Record<string, string> | null>(null);
  const [focus, setFocus] = useState<NumCard>(cards[0]);
  const [selected, setSelected] = useState<string | null>(null);
  const [miss, setMiss] = useState<{ id: string; n: number } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [own, setOwn] = useState("5/9");
  const [guess, setGuess] = useState<number | null>(null);
  const [ghost, setGhost] = useState<{ label: string; x: number; y: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const drag = useRef<{ id: string; x: number; y: number } | null>(null);
  const replay = useReplay();

  const derived: Record<string, string> = Object.fromEntries(cards.slice(0, steps.index).map((c) => [c.id, answer(c)]));
  const placed = manual ?? derived;
  const sortedCount = Object.keys(placed).length;
  const stepCard = steps.index > 0 ? cards[steps.index - 1] : null;

  // Moving through the steps shows the worked sort again.
  const hooked: StepState = {
    ...steps,
    next: () => { setManual(null); setMsg(null); if (steps.index < cards.length) setFocus(cards[steps.index]); steps.next(); },
    prev: () => { setManual(null); setMsg(null); if (steps.index > 1) setFocus(cards[steps.index - 2]); steps.prev(); },
    go: (i: number) => { setManual(null); setMsg(null); if (i > 0) setFocus(cards[i - 1]); steps.go(i); },
    play: () => { setManual(null); setMsg(null); steps.play(); },
    reset: () => { setManual(null); setMsg(null); setFocus(cards[0]); steps.reset(); },
  };
  const shownFocus = steps.playing && stepCard ? stepCard : focus;

  function drop(id: string, bin: string) {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    setSelected(null);
    if (answer(card) === bin) {
      setManual({ ...placed, [id]: bin });
      setFocus(card);
      setMsg({ ok: true, text: card.note });
    } else {
      setMiss({ id, n: (miss?.n ?? 0) + 1 });
      setFocus(card);
      setMsg({ ok: false, text: `Not ${bins.find((b) => b.id === bin)?.label}. Hint: look at the decimal of ${card.label} and its remainders below. Does it stop, repeat, or keep going with no pattern?` });
    }
  }

  function onDown(event: ReactPointerEvent<HTMLButtonElement>, card: NumCard) {
    if (event.button !== 0) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail for inactive pointers; the drop still uses the pointer position.
    }
    drag.current = { id: card.id, x: event.clientX, y: event.clientY };
  }
  function onMove(event: ReactPointerEvent<HTMLButtonElement>, card: NumCard) {
    const d = drag.current;
    if (!d) return;
    if (Math.hypot(event.clientX - d.x, event.clientY - d.y) > 6) {
      setGhost({ label: card.label, x: event.clientX, y: event.clientY });
      const under = document.elementFromPoint(event.clientX, event.clientY);
      setOver(under?.closest<HTMLElement>("[data-bin]")?.dataset.bin ?? null);
    }
  }
  function onUp(event: ReactPointerEvent<HTMLButtonElement>, card: NumCard) {
    const d = drag.current;
    drag.current = null;
    setGhost(null);
    setOver(null);
    if (!d) return;
    const moved = Math.hypot(event.clientX - d.x, event.clientY - d.y) > 6;
    if (!moved) {
      setSelected(selected === card.id ? null : card.id);
      return;
    }
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const bin = under?.closest<HTMLElement>("[data-bin]")?.dataset.bin;
    if (bin) drop(card.id, bin);
  }

  const ownCard = parseNumber(own);
  const caption2 =
    steps.index === 0
      ? `Step 1: ${cards.length} number cards. Drag each one (or tap a card, then a box) into the right box, or press ▶ to watch.`
      : `Step ${steps.index + 1}: ${stepCard!.note}`;

  const tray = cards.filter((c) => !placed[c.id]);

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn
              label="Try your own number"
              value={own}
              onValue={(v) => { setOwn(v); const c = parseNumber(v); if (c) { setFocus({ ...c, note: ownNote(c) }); replay.replay(); } }}
              check={numberProblem}
              maxLength={12}
              hint="Type √ as sqrt, for example sqrt 20."
              examples={[{ value: "5/9" }, { value: "sqrt 20", label: "√20" }, { value: "22/7" }]}
            />
            {ownCard ? (
              <p className="qa-note">
                {ownCard.label}: <b className={ownCard.kind === "irr" ? "qa-no" : "qa-yes"}>{ownCard.kind === "irr" ? "irrational" : "rational"}</b>
              </p>
            ) : null}
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={sortedCount > 0} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${shownFocus.label} = ${shownFocus.int}${shownFocus.pre || shownFocus.rep ? "." : ""}${shownFocus.pre}${shownFocus.rep ? `${shownFocus.rep}${shownFocus.rep}…` : shownFocus.kind === "irr" ? "…" : ""}\n${shownFocus.note || ownNote(shownFocus)}`} highlights={[shownFocus.note || ownNote(shownFocus)]} />}
      >
        <div className="qa qc-sorter">
          <QIdea idea={IDEA}>{here}</QIdea>
          <div className="qc-tray" aria-label="Cards to sort">
            {tray.length === 0 ? <p className="qa-note">All sorted. Press Reset to start again.</p> : null}
            {tray.map((card) => (
              <button
                key={`${card.id}-${miss?.id === card.id ? miss.n : 0}`}
                type="button"
                className={`qc-card${selected === card.id ? " is-on" : ""}${miss?.id === card.id ? " is-miss" : ""}`}
                data-card={card.id}
                aria-pressed={selected === card.id}
                onPointerDown={(e) => onDown(e, card)}
                onPointerMove={(e) => onMove(e, card)}
                onPointerUp={(e) => onUp(e, card)}
                onPointerCancel={() => { drag.current = null; setGhost(null); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(selected === card.id ? null : card.id); } }}
              >
                {card.label}
              </button>
            ))}
          </div>
          <div className="qc-bins" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${bins.length > 2 ? 150 : 180}px), 1fr))` }}>
            {bins.map((bin) => (
              <button
                key={bin.id}
                type="button"
                data-bin={bin.id}
                data-proof={`bin-${bin.id}`}
                className={`qc-bin${over === bin.id ? " is-over" : ""}${selected ? " is-ready" : ""}`}
                onClick={() => { if (selected) drop(selected, bin.id); }}
                aria-label={`${bin.label} box${selected ? `: put ${cards.find((c) => c.id === selected)?.label} here` : ""}`}
              >
                <span className="qc-bin-head">
                  <b>{bin.label}</b>
                  <small>{bin.note}</small>
                </span>
                <span className="qc-bin-cards">
                  {cards.filter((c) => placed[c.id] === bin.id).map((c) => (
                    <span key={c.id} className="qc-card is-placed" data-card={c.id}>
                      {c.label}
                    </span>
                  ))}
                </span>
              </button>
            ))}
          </div>
          {msg ? (
            <p className={msg.ok ? "board-ok" : "teach-hint"} role="status">
              <strong>{msg.ok ? "✓ Right." : "Not quite."}</strong> {msg.text}
            </p>
          ) : null}
          <div className="qa-box">
            <QBar>
              <p>Decimal expansion of {shownFocus.label}, and why</p>
              <ReplayButton onClick={replay.replay} />
            </QBar>
            <Expansion card={shownFocus} run={replay.key + steps.index} />
            <RemainderTrail card={shownFocus} />
          </div>
          <StepPlayer steps={hooked} caption={caption2} label="Sort the numbers step by step" />
        </div>
        {ghost ? (
          <span className="qc-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
            {ghost.label}
          </span>
        ) : null}
      </DemoFrame>
      <PracticeDock topicId="qclass" conceptId={conceptId} revealed={sortedCount > 0} items={challenges} />
    </>
  );
}

const RATIONAL_BINS: Bin[] = [
  { id: "rat", label: "Rational", note: "p/q · stops or repeats" },
  { id: "irr", label: "Irrational", note: "never ends, never repeats" },
];

export function RationalSorterDemo() {
  return (
    <SorterView
      conceptId="q-cl-rational"
      title="Number sorter: rational or irrational?"
      caption="Drag each card into Rational or Irrational (or tap a card, then a box). Below, its decimal comes out of a long division p ÷ q. The remainders can only be 0 to q − 1, so the division must stop (remainder 0) or repeat (an old remainder comes back). A number with no p ÷ q, like √11, has no such list, so its digits never settle."
      here="Here we ask: can the number be written as p ÷ q with whole numbers? If yes, the remainders of that division must stop or repeat."
      cards={[C.c036, C.c59, C.sqrt11, C.c45, C.sqrt16, C.sqrt20, C.c227, C.pi]}
      bins={RATIONAL_BINS}
      answer={(c) => (c.kind === "irr" ? "irr" : "rat")}
      predict={{ question: "Among 0.36, 5/9, √11 and 4.5, which cannot be written as p/q?", options: ["0.36", "5/9", "√11", "4.5"], answer: 2, explain: "11 is not a perfect square, so √11 never ends and never repeats." }}
      challenges={[
        { kind: "choice", prompt: "Among 0.36, 5/9, √11 and 4.5, which one cannot be written as a fraction of two integers?", options: ["√11", "5/9", "0.36", "4.5"], answer: 0, explain: "√11 is irrational, because 11 is not a perfect square.", hint: "Which decimal never ends and never repeats?", proof: '[data-card="sqrt11"]' },
        { kind: "choice", prompt: "√16 is…", options: ["rational", "irrational"], answer: 0, explain: "√16 = 4 = 4/1, so it is rational.", hint: "Work out √16 first. Is 16 a perfect square?", proof: '[data-card="sqrt16"]' },
        { kind: "choice", prompt: "22/7 is…", options: ["rational, a ratio of integers", "irrational, because it is π"], answer: 0, explain: "22/7 is a ratio of integers; it is only an approximation of π.", hint: "Is 22/7 written as p/q with integers p and q?", proof: '[data-card="c227"]' },
      ]}
    />
  );
}

export function DecimalsSorterDemo() {
  return (
    <SorterView
      conceptId="q-cl-decimals"
      title="Stops, repeats or neither?"
      caption="Sort each number by its decimal: terminating (stops), repeating (a block repeats for ever) or neither (never ends, never repeats). The remainder trail shows why: remainder 0 means it stops; a remainder that comes back (amber ↻) means the digits repeat from there."
      here="Here we read the remainders of p ÷ q: reaching 0 means the decimal stops; an old remainder coming back means it repeats."
      cards={[C.c036, C.c59, C.c45, C.c511, C.c34, C.c227, C.sqrt11, C.pi]}
      bins={[
        { id: "term", label: "Terminating", note: "stops · rational" },
        { id: "rep", label: "Repeating", note: "block repeats · rational" },
        { id: "irr", label: "Neither", note: "irrational" },
      ]}
      answer={(c) => c.kind}
      predict={{ question: "5/9 as a decimal…", options: ["stops", "repeats", "never ends, never repeats"], answer: 1, explain: "5/9 = 0.555…, the block 5 repeats." }}
      challenges={[
        { kind: "choice", prompt: "5/9 = 0.555… is a…", options: ["repeating decimal", "terminating decimal", "decimal that never ends or repeats"], answer: 0, explain: "The block 5 repeats for ever, so it is rational.", hint: "Watch the highlighted block in its expansion.", proof: '[data-card="c59"]' },
        { kind: "choice", prompt: "Which decimal terminates?", options: ["4.5", "5/9", "π"], answer: 0, explain: "4.5 stops after one decimal digit.", hint: "Which one has the ■ stop sign?", proof: '[data-proof="bin-term"]' },
        { kind: "choice", prompt: "Why is π irrational?", options: ["Its decimal never ends or repeats", "It is close to 22/7"], answer: 0, explain: "π never ends or repeats; 22/7 is only an approximation.", hint: "22/7 is rational. What is different about π's decimal?", proof: '[data-card="pi"]' },
      ]}
    />
  );
}

/* =================================================================== 2. Repeating decimal to fraction */

function blockProblem(text: string) {
  const t = text.trim();
  if (!/^\d{1,3}$/.test(t)) return "Type the repeating block: 1 to 3 digits, like 45.";
  if (/^0+$/.test(t)) return "0.000… is just 0. Try a block like 45.";
  return null;
}

export function RepeatingDemo() {
  const [block, setBlock] = useState("45");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const steps = useStepPlayer(5, "last", 1000);
  const at = steps.index;
  const n = block.length;
  const k = 10 ** n;
  const num = Number(block);
  const den = k - 1;
  const g = gcd(num, den);
  const tail = block.repeat(Math.max(2, Math.ceil(4 / n)));
  const xText = `0.${tail}…`;
  const kxText = `${num}.${tail}…`;
  const simp = g > 1 ? `${num}/${den} = ${num / g}/${den / g}` : `${num}/${den}`;
  const final = den / g === 1 ? `${num / g}` : `${num / g}/${den / g}`;
  const zeros = "0".repeat(n);
  const cancel = at >= 2;

  const lines = [
    `Let x = ${xText}`,
    `The repeating block has ${n} digit${n > 1 ? "s" : ""}, so multiply by 1${zeros}: 1${zeros}x = ${kxText}`,
    `Subtract: 1${zeros}x − x = ${kxText} − ${xText}, so ${den}x = ${num}.`,
    `${den}x = ${num}`,
    `x = ${simp}. So ${xText} is rational.`,
  ];
  const captions = [
    `Step 1: call the repeating decimal x. Here x = ${xText}.`,
    `Step 2: the block “${block}” has ${n} digit${n > 1 ? "s" : ""}, so multiply by 1${zeros}. The block moves ${n} place${n > 1 ? "s" : ""} left.`,
    "Step 3: line the two up and subtract. The repeating parts are identical, so they cancel out.",
    `Step 4: only whole numbers are left: ${den}x = ${num}.`,
    `Step 5: divide by ${den}${g > 1 ? ` and simplify by ${g}` : ""}: x = ${final}. A ratio of integers, so it is rational.`,
  ];

  return (
    <>
      <DemoFrame
        title="Repeating decimal to fraction"
        caption="The A1 working for 0.4545…: let x be the decimal, multiply by 100, subtract so the repeating parts cancel, then solve. Type any repeating block of 1 to 3 digits."
        controls={
          <>
            <TryOwn
              label="Repeating block (0.block block …)"
              value={block}
              onValue={(v) => { setBlock(v.trim()); replay.replay(); }}
              check={blockProblem}
              maxLength={3}
              inputMode="numeric"
              examples={[{ value: "45", label: "0.4545…" }, { value: "5", label: "0.555…" }]}
            />
            <PredictHint spec={{ context: "Let x = 0.4545… (the block 45 repeats for ever). Then 100x = 45.4545…", question: "What happens to the …4545… parts when we subtract 100x − x?", options: ["They cancel out", "They double", "They stay"], answer: 0, explain: "100x = 45.4545… and x = 0.4545… have exactly the same repeating tail, so subtracting removes it and leaves 99x = 45." }} guess={guess} onGuess={setGuess} revealed={steps.moved || block !== "45"} />
          </>
        }
        footer={<PromptPanel label="Working" code={lines.slice(0, at + 1).join("\n")} highlights={at >= 4 ? [`x = ${simp}`] : []} />}
      >
        <div className="qa">
          <QBar>
            <p>Line up and subtract</p>
            <ReplayButton onClick={() => { replay.replay(); steps.go(2); }} label="↻ Replay the cancel" />
          </QBar>
          <QIdea idea={IDEA}>
            Here we go backwards: a repeating decimal came from some p ÷ q, and subtracting cancels the repeating tail so we can find it{at >= 4 ? `: ${final}` : ""}.
          </QIdea>
          <div className="qc-sub" key={`${block}-${replay.key}`} data-proof="subtract">
            <div className={at >= 1 ? "qc-sub-row" : "qc-sub-row is-hidden"}>
              <span className="qc-sub-name">1{zeros}x =</span>
              <span className="qc-sub-whole">{num}</span>
              <span className={cancel ? "qc-sub-tail is-cancel" : "qc-sub-tail"}>.{tail}…</span>
            </div>
            <div className="qc-sub-row">
              <span className="qc-sub-name">{at >= 1 ? "−  " : ""}x =</span>
              <span className="qc-sub-whole">0</span>
              <span className={cancel ? "qc-sub-tail is-cancel" : "qc-sub-tail"}>.{tail}…</span>
            </div>
            {at >= 2 ? (
              <div className="qc-sub-row is-total">
                <span className="qc-sub-name">{den}x =</span>
                <span className="qc-sub-whole">{num}</span>
                <span className="qc-sub-tail is-zero">{cancel ? "  (tails cancel)" : ""}</span>
              </div>
            ) : null}
          </div>
          {at >= 4 ? (
            <QResult proof="answer">
              {xText} = <b>{final}</b> → rational
            </QResult>
          ) : (
            <QResult state="wait">x = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Convert step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qclass"
        conceptId="q-cl-convert"
        revealed={steps.moved || block !== "45"}
        items={[
          { kind: "choice", prompt: "x = 0.4545… has a 2-digit repeating block. Multiply x by…", options: ["100", "10", "99"], answer: 0, explain: "The repeating block has 2 digits, so multiply by 100: 100x = 45.4545…", hint: "Use one zero for each repeating digit.", proof: '[data-proof="subtract"]' },
          { kind: "choice", prompt: "100x − x = 45.4545… − 0.4545… gives…", options: ["99x = 45", "100x = 45", "x = 45"], answer: 0, explain: "The repeating parts cancel, leaving 99x = 45.", hint: "100x take away one x leaves how many x?", proof: '[data-proof="subtract"]' },
          { kind: "choice", prompt: "x = 45/99 in lowest terms is…", options: ["5/11", "9/11", "4/9"], answer: 0, explain: "Divide 45 and 99 by 9: x = 5/11.", hint: "45 and 99 are both multiples of 9.", proof: '[data-proof="answer"]' },
        ]}
      />
    </>
  );
}

/* =================================================================== 3. Prime or composite: factor-pair rectangles */

export function factorPairs(n: number) {
  return divisors(n).filter((d) => d * d <= n).map((d) => [d, n / d] as [number, number]);
}

function Rect({ rows, cols, delay }: { rows: number; cols: number; delay: number }) {
  return (
    <figure className="qc-rect">
      <div className="qc-rect-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, width: `min(100%, ${cols * 16}px)` }} aria-hidden="true">
        {Array.from({ length: rows * cols }, (_, i) => (
          <i key={i} style={{ animationDelay: `${delay + Math.min(i, 30) * 12}ms` }} />
        ))}
      </div>
      <figcaption>
        {rows} × {cols}
      </figcaption>
    </figure>
  );
}

export function PrimeGridView({
  topicId,
  conceptId,
  start,
  examples,
  title,
  caption,
  predict,
  challenges,
  idea,
}: {
  topicId: TopicId;
  conceptId: string;
  start: number;
  examples: number[];
  title: string;
  caption: string;
  predict: PredictSpec;
  challenges: Challenge[];
  /** Optional idea strip (and division tests from 2 to √n) for topics that frame primes as a division test. */
  idea?: { text: string; here: (n: number, facs: number[]) => string };
}) {
  const [n, setN] = useState(start);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const pairs = factorPairs(n);
  const facs = divisors(n);
  const steps = useStepPlayer(pairs.length + 1, "last", 900);
  const at = steps.index;
  const shownPairs = pairs.slice(0, Math.min(at + 1, pairs.length));
  const final = at >= pairs.length;
  const verdict = n === 1 ? "neither" : facs.length === 2 ? "prime" : "composite";
  const verdictText =
    verdict === "neither" ? "Neither: 1 has only one factor." : verdict === "prime" ? `Prime: exactly two factors, 1 and ${n}.` : `Composite: ${facs.length} factors, more than two.`;
  const captions = [
    ...pairs.map(([a, b], i) => `Step ${i + 1}: ${n} dots ${a === 1 && b === 1 ? "make one square: 1 × 1" : `fill a ${a} × ${b} rectangle`}, so ${a === b ? a : `${a} and ${b}`} ${a === b ? "is a factor" : "are factors"}.`),
    `Step ${pairs.length + 1}: ${n} has ${facs.length} factor${facs.length > 1 ? "s" : ""} (${facs.join(", ")}). ${verdictText}`,
  ];

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn
              label="Your number (1 to 100)"
              value={String(n)}
              onValue={(v) => { setN(toInt(v)); replay.replay(); }}
              check={wholeCheck(1, 100)}
              maxLength={3}
              inputMode="numeric"
              examples={examples.map((e) => ({ value: String(e) }))}
            />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={steps.moved || n !== start} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Factors of ${n}: ${facs.join(", ")}\nNumber of factors: ${facs.length}\n${verdictText}`} highlights={final ? [verdictText] : []} />}
      >
        <div className="qa">
          <QBar>
            <p>Every way to arrange {n} dots in a rectangle</p>
            <ReplayButton onClick={replay.replay} />
          </QBar>
          {idea ? <QIdea idea={idea.text}>{idea.here(n, facs)}</QIdea> : null}
          <div className="qc-rects" key={`${n}-${replay.key}`} data-proof="rects">
            {shownPairs.map(([a, b], i) => (
              <Rect key={i} rows={a} cols={b} delay={i * 120} />
            ))}
          </div>
          <QChips label={`Factors of ${n}`} items={facs.map((f) => ({ text: f, tone: final ? (f === 1 || f === n ? "main" : "alt") : shownPairs.some(([a, b]) => a === f || b === f) ? "main" : "faint", key: f }))} />
          {idea && final && n >= 4 ? (
            <div className="qcl-tests" data-proof="tests">
              <p className="qa-box-label">
                Divide {n} by 2 to {Math.floor(Math.sqrt(n))} (up to √{n}): what is left over?
              </p>
              <QChips
                label={`${n} divided by 2 to ${Math.floor(Math.sqrt(n))}`}
                items={Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).map((d) => ({
                  text: <>÷{d} <small>left {n % d}</small></>,
                  tone: n % d === 0 ? "ok" : "faint",
                  key: d,
                }))}
              />
              <p className="qa-note">
                {facs.length === 2
                  ? `Every try leaves something over, so only 1 and ${n} divide ${n} exactly.`
                  : `Left 0 means it divides exactly: a rectangle with no dots left over.`}
              </p>
            </div>
          ) : null}
          {final ? (
            <QResult proof="verdict">
              {n} → <b>{verdict === "neither" ? "Neither" : verdict === "prime" ? "Prime" : "Composite"}</b> ({facs.length} factor{facs.length > 1 ? "s" : ""})
            </QResult>
          ) : (
            <QResult state="wait">Keep stepping to count the factors…</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Find the factor pairs" />
        </div>
      </DemoFrame>
      <PracticeDock topicId={topicId} conceptId={conceptId} revealed={steps.moved || n !== start} items={challenges} />
    </>
  );
}

export function PrimeCompositeDemo() {
  return (
    <PrimeGridView
      topicId="qclass"
      conceptId="q-cl-prime"
      start={15}
      examples={[13, 15, 1]}
      title="Prime or composite? Count the rectangles"
      caption="A factor divides the number with nothing left over, so the dots fill a rectangle exactly (15 = 3 rows of 5). Exactly two factors (only the 1 × n strip) means prime; more than two means composite; 1 has one factor, so it is neither."
      idea={{
        text: IDEA,
        here: (n, facs) =>
          n === 1
            ? "Here we test which whole numbers divide 1 exactly: only 1 does."
            : `Here we test which whole numbers divide ${n} with nothing left over: ${facs.length} do (${facs.join(", ")}).`,
      }}
      predict={{ context: "Arrange 15 dots in a full rectangle of equal rows. A 3 × 5 and a 5 × 3 rectangle count as the same one.", question: "How many different rectangles can 15 dots make?", options: ["1", "2", "4"], answer: 1, explain: "Only 1 × 15 and 3 × 5 work, so 2 rectangles, and 15 has four factors: 1, 3, 5, 15." }}
      challenges={[
        { kind: "choice", prompt: "13 is…", options: ["prime", "composite", "neither"], answer: 0, explain: "13 is prime (factors 1, 13).", hint: "Try the 13 chip. How many rectangles can 13 dots make?", proof: '[data-proof="rects"]' },
        { kind: "choice", prompt: "Why is 1 neither prime nor composite?", options: ["It has only one factor", "It is odd", "It has two factors"], answer: 0, explain: "A prime has exactly two factors; 1 has only one.", hint: "Try the 1 chip and count its factors.", proof: '[data-proof="verdict"]' },
        { kind: "choice", prompt: "How many factors does 15 have?", options: ["4", "2", "3"], answer: 0, explain: "15 is composite (factors 1, 3, 5, 15).", hint: "Read the chips under the rectangles.", proof: '[data-proof="rects"]' },
      ]}
    />
  );
}

/* =================================================================== 4. Co-prime checker */

const PAIR_RE = /^\s*(\d{1,4})\s*(?:,|and|&|\s)\s*(\d{1,4})\s*$/i;
function pairProblem(text: string) {
  const m = PAIR_RE.exec(text);
  if (!m) return "Type two numbers, like 8, 9.";
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (a < 2 || b < 2) return "Use numbers from 2 to 9999 so each has prime factors.";
  return null;
}

/**
 * Sort the prime factors of a and b into three zones. A prime that divides both moves to the middle (as many copies
 * as both have). The middle multiplied together is the HCF; an empty middle means only 1 divides both: co-prime.
 */
function splitPrimes(fa: [number, number][], fb: [number, number][]) {
  const ea = new Map(fa);
  const eb = new Map(fb);
  const primes = [...new Set([...ea.keys(), ...eb.keys()])].sort((x, y) => x - y);
  const left: number[] = [];
  const mid: number[] = [];
  const right: number[] = [];
  for (const p of primes) {
    const x = ea.get(p) ?? 0;
    const y = eb.get(p) ?? 0;
    const both = Math.min(x, y);
    for (let i = 0; i < both; i++) mid.push(p);
    for (let i = both; i < x; i++) left.push(p);
    for (let i = both; i < y; i++) right.push(p);
  }
  return { left, mid, right, hcf: mid.reduce((x, y) => x * y, 1) };
}

function FactorVenn({ a, b, fa, fb, at }: { a: number; b: number; fa: [number, number][]; fb: [number, number][]; at: number }) {
  const { left, mid, right, hcf } = splitPrimes(fa, fb);
  const sorted = at >= 2;
  const all = (list: [number, number][]) => list.flatMap(([p, e]) => Array.from({ length: e }, () => p));
  const shownLeft = sorted ? left : all(fa);
  const shownRight = sorted ? right : all(fb);
  const chips = (list: number[], tone: string, proof?: string) => list.map((p, i) => ({ text: p, tone, key: `${p}-${i}`, proof }));
  return (
    <div className="qcl-venn" data-proof="venn" role="img" aria-label={`Prime factors of ${a} and ${b}. In both: ${sorted ? (mid.length ? mid.join(", ") : "none") : "not sorted yet"}.`}>
      <div className="qcl-zone is-main">
        <p className="qcl-zone-head">{sorted ? `only in ${a}` : `${a} = ${factorStr(a)}`}</p>
        {shownLeft.length ? <QChips label={`Primes only in ${a}`} items={chips(shownLeft, "main")} /> : <p className="qa-note">none</p>}
      </div>
      <div className={`qcl-zone is-mid${sorted ? " is-on" : ""}${sorted && !mid.length ? " is-empty" : ""}`}>
        <p className="qcl-zone-head">divides both</p>
        {!sorted ? (
          <p className="qa-note">?</p>
        ) : mid.length ? (
          <QChips label={`Primes in both ${a} and ${b}`} items={chips(mid, "look", "shared")} />
        ) : (
          <p className="qcl-empty">only 1</p>
        )}
        {at >= 3 ? <p className="qcl-zone-foot">HCF = {mid.length ? `${mid.join(" × ")} = ${hcf}` : "1"}</p> : null}
      </div>
      {at >= 1 ? (
        <div className="qcl-zone is-alt">
          <p className="qcl-zone-head">{sorted ? `only in ${b}` : `${b} = ${factorStr(b)}`}</p>
          {shownRight.length ? <QChips label={`Primes only in ${b}`} items={chips(shownRight, "alt")} /> : <p className="qa-note">none</p>}
        </div>
      ) : null}
    </div>
  );
}

export function CoprimeDemo() {
  const [pair, setPair] = useState("8, 9");
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const m = PAIR_RE.exec(pair)!;
  const a = Number(m[1]);
  const b = Number(m[2]);
  const fa = factorise(a);
  const fb = factorise(b);
  const shared = fa.map(([p]) => p).filter((p) => fb.some(([q]) => q === p));
  const h = gcd(a, b);
  const co = h === 1;
  const steps = useStepPlayer(4, "last", 900);
  const at = steps.index;
  const facText = (n: number, list: [number, number][]) => `${n} = ${list.map(([p, e]) => (e > 1 ? pw(p, e) : String(p))).join(" × ")}`;
  const captions = [
    `Step 1: break ${a} into primes: ${facText(a, fa)}.`,
    `Step 2: break ${b} into primes: ${facText(b, fb)}.`,
    shared.length
      ? `Step 3: move every prime that divides both into the middle: ${shared.join(", ")}.`
      : "Step 3: move every prime that divides both into the middle: there is none, so only 1 divides both.",
    co ? `Step 4: the middle is empty, so HCF(${a}, ${b}) = 1 → co-prime.` : `Step 4: multiply the middle: HCF(${a}, ${b}) = ${h}, not 1 → not co-prime.`,
  ];

  return (
    <>
      <DemoFrame
        title="Co-prime checker"
        caption="Each number is broken into prime chips (teal for the first, blue for the second). Any prime that divides both moves to the middle; the middle multiplied together is the HCF. An empty middle means only 1 divides both: HCF = 1, co-prime, even when both numbers are composite."
        controls={
          <>
            <TryOwn label="Two numbers" value={pair} onValue={(v) => { setPair(v); replay.replay(); }} check={pairProblem} maxLength={12} examples={[{ value: "8, 9" }, { value: "13, 15" }, { value: "9, 15" }]} />
            <PredictHint spec={{ question: "8 and 9 are both composite. Are they co-prime?", options: ["Yes", "No"], answer: 0, explain: "8 = 2³ and 9 = 3² share no prime factor, so HCF(8, 9) = 1." }} guess={guess} onGuess={setGuess} revealed={steps.moved || pair !== "8, 9"} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${facText(a, fa)}\n${facText(b, fb)}\nShared prime factors: ${shared.length ? shared.join(", ") : "none"}\nHCF(${a}, ${b}) = ${h}${co ? " → co-prime" : " → not co-prime"}`} highlights={at >= 3 ? [`HCF(${a}, ${b}) = ${h}`] : []} />}
      >
        <div className="qa" key={`${pair}-${replay.key}`}>
          <QBar>
            <p>What divides {a}, what divides {b}, what divides both</p>
            <ReplayButton onClick={replay.replay} />
          </QBar>
          <QIdea idea={IDEA}>
            Here we test which numbers divide both {a} and {b} with nothing left over{at >= 3 ? (co ? ": only 1 does." : `: ${h} does, so not only 1.`) : "."}
          </QIdea>
          <FactorVenn a={a} b={b} fa={fa} fb={fb} at={at} />
          {at >= 3 ? (
            <QResult state={co ? "ok" : "bad"} proof="hcf">
              {co ? <>HCF = <b>1</b> → co-prime</> : <>HCF = <b>{h}</b> → not co-prime</>}
            </QResult>
          ) : (
            <QResult state="wait">HCF = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Check co-prime step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qclass"
        conceptId="q-cl-coprime"
        revealed={steps.moved || pair !== "8, 9"}
        items={[
          { kind: "choice", prompt: "8 = 2³ and 9 = 3². HCF(8, 9) = ?", options: ["1", "2", "72"], answer: 0, explain: "They share no prime factor, so HCF(8, 9) = 1.", hint: "Is any chip in the middle zone?", proof: '[data-proof="hcf"]' },
          { kind: "choice", prompt: "8 and 9 are…", options: ["both composite but co-prime", "both prime", "not co-prime"], answer: 0, explain: "Both are composite (8 = 2³ and 9 = 3²), but HCF(8, 9) = 1.", hint: "Co-prime is about common factors, not about being prime.", proof: '[data-proof="hcf"]' },
          { kind: "choice", prompt: "Co-prime numbers have…", options: ["no common factor other than 1", "no factors at all", "only prime factors"], answer: 0, explain: "So their HCF is 1.", hint: "Try 9, 15: the chip 3 moves to the middle.", proof: '[data-proof="hcf"]' },
        ]}
      />
    </>
  );
}
