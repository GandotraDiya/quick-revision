import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { TopicId } from "../types";
import { Avatar, CAST, PLACE_LABEL, PlaceArt, Prop, type CastId, type Mood, type Place } from "./enCast";
import { canSpeak, readSoundPref, speak, stopSpeech, writeSoundPref } from "./enVoice";
import { displayOrder, PracticeDock, type Challenge } from "./genaiPractice";

/* ------------------------------------------------------------------------------------------------
 * English scenes: the detective steps told as a short conversation between the cast in a college place.
 *
 * The whole scene is one fixed-height card that fits on screen. Wide cards use two columns: the scene and
 * the chat on the left, and the sentence card and answer options on the right, always visible. Narrow cards
 * stack a short scene strip, the chat, and the sentence and options pinned at the bottom.
 *
 * Lines arrive one by one with a typing indicator. The speaking character bounces and shows a short speech
 * bubble. When a character asks, big lettered options appear (one attempt, shuffled). The right one turns
 * green, a wrong one red, and the "Why" panel appears under the options with "Next ▶" in a fixed place.
 * The sentence card acts out the grammar: words fly into labelled boxes, get a label badge, the clue word is
 * circled with an arrow to the key word, and a wrong word fades while the right one slides in.
 * Everything is CSS and React. "Skip animation" and prefers-reduced-motion show everything instantly.
 * ---------------------------------------------------------------------------------------------- */

export type Tone = 1 | 2 | 3 | 4;
export type BWord = {
  t: string;
  /** Highlighted in amber: the key word being discussed. */
  glow?: boolean;
  /** The labelled box this word has moved into (its chip flies into the box and the word gets a badge). */
  box?: string;
  /** A badge under the word (defaults to the box label for boxed words). */
  tag?: string;
  /** The clue word (the, a, will, Please…): circled. */
  clue?: boolean;
  /** A wrong word: it wobbles and turns red. */
  bad?: boolean;
  /** This word replaced `was`: the old word fades out and this one slides in. */
  was?: string;
  /** A sentence-part block label, e.g. "S", "V", "O", "time". */
  role?: string;
  tone?: Tone;
  /** An empty slot (shown as a dashed blank). */
  blank?: boolean;
  /** Newly added (e.g. a sentence joining a paragraph): it rises into place. */
  enter?: boolean;
  /** Found with the magnifying glass: lit up, with a 🔍 in front; the rest of the passage dims. */
  lens?: boolean;
};
export type BBox = { id: string; label: string; tone: Tone; items?: string[] };
/** `prop` changes the scene ("dim", "lit", "bus"); `act` makes a character hold up an item. */
export type Act = { who: CastId; item: "bag" };
/** One line of an email being written (header, subject, greeting, a body sentence, sign-off). */
export type ELine = { text: string; role?: string; tone?: Tone; enter?: boolean; glow?: boolean; was?: string };
/** `para`: a paragraph card (smaller text, each [bracketed] sentence flows inline in its colour).
 *  `email`: a compose window instead of a sentence; `sent` plays the send animation. */
export type Board = { label?: string; words: BWord[]; boxes?: BBox[]; arrows?: { from: number; to: number }[]; build?: boolean; prop?: string; act?: Act; para?: boolean; sweep?: boolean; email?: { lines: ELine[]; sent?: boolean } };

export type Beat =
  | { say: CastId; text: string; mood?: Mood; board?: Board }
  | {
      ask: CastId;
      text: string;
      options: string[];
      answer: number;
      why: string;
      /** The asker's own words when the student is right (defaults to the why line). */
      yes?: string;
      /** Who explains a wrong answer (defaults to Ms. Rao, or another friend). */
      explainer?: CastId;
      board?: Board;
      /** The board after the answer (always shows the correct result). */
      then?: Board;
    };

/* ----------------------------------------------------------------- building boards from plain text */

const strip = (s: string) => s.replace(/[.,!?;:”"]+$/, "").replace(/^[“"]/, "");

/**
 * Turn a sentence into a board. Words are split on spaces; [square brackets] keep a phrase together.
 * `marks` sets word states by word (punctuation ignored); add #2 for the second copy of a word.
 * `arrows` are [from, to] pairs using the same keys.
 */
export function board(
  text: string,
  opts: { marks?: Record<string, Partial<BWord>>; arrows?: [string, string][]; boxes?: BBox[]; label?: string; build?: boolean; prop?: string; act?: Act; para?: boolean; sweep?: boolean } = {},
): Board {
  const tokens = text.match(/\[[^\]]+\][.,!?]?|\S+/g) ?? [];
  const seen: Record<string, number> = {};
  const keys: string[] = [];
  const words: BWord[] = tokens.map((tok) => {
    const t = tok.replace(/[[\]]/g, "");
    const base = strip(t);
    seen[base] = (seen[base] ?? 0) + 1;
    const key = seen[base] > 1 ? `${base}#${seen[base]}` : base;
    keys.push(key);
    const mark = opts.marks?.[key];
    return { t, ...(t.includes("____") ? { blank: true } : {}), ...(mark ?? {}) };
  });
  const find = (k: string) => keys.indexOf(k);
  const arrows = (opts.arrows ?? []).map(([a, b]) => ({ from: find(a), to: find(b) })).filter((a) => a.from >= 0 && a.to >= 0);
  return { words, boxes: opts.boxes, arrows, label: opts.label, build: opts.build, prop: opts.prop, act: opts.act, para: opts.para, sweep: opts.sweep };
}

/** The key `board()` gives the k-th blank (0-based): "____", "____#2", "____#3"… */
export const bk = (k: number) => (k === 0 ? "____" : `____#${k + 1}`);

/**
 * A sentence or paragraph with ____ blanks, the first `n` filled with `fills`. Filled words go into the box
 * given in `box` (or get `tone`); with `fresh`, the newest one slides in over the blank. Blank `n` glows
 * (it is the one being asked about). `marks` and `arrows` use the usual keys, and `bk(k)` for blank k.
 */
export function fillBlanks(
  text: string,
  fills: string[],
  n: number,
  opts: { label?: string; boxes?: BBox[]; box?: (string | undefined)[]; tone?: Tone; fresh?: boolean; marks?: Record<string, Partial<BWord>>; arrows?: [string, string][]; prop?: string; act?: Act; para?: boolean } = {},
): Board {
  const b = board(text, { label: opts.label, boxes: opts.boxes, marks: opts.marks, arrows: opts.arrows, prop: opts.prop, act: opts.act, para: opts.para });
  let k = 0;
  b.words = b.words.map((w) => {
    if (!w.t.includes("____")) return w;
    const i = k++;
    if (i === n) return { ...w, glow: true };
    if (i > n) return w;
    const box = opts.box?.[i];
    return { ...w, t: w.t.replace(/_{4,}/, fills[i]), blank: false, glow: false, box, tone: box ? w.tone : (w.tone ?? opts.tone ?? 1), ...(opts.fresh && i === n - 1 ? { was: "____" } : {}) };
  });
  return b;
}

/* ----------------------------------------------------------------- timeline */

type Reaction = "jump" | "scratch";
type Msg =
  | { kind: "say"; who: CastId; text: string; mini?: string; mood: Mood; board?: Board; moods?: Partial<Record<CastId, Mood>>; ask?: number; tone?: "ok" | "bad"; react?: Reaction; why?: string }
  | { kind: "me"; text: string; ok: boolean; board?: Board };

function explainerFor(asker: CastId, cast: CastId[], chosen?: CastId): CastId {
  if (chosen && chosen !== asker) return chosen;
  if (cast.includes("rao") && asker !== "rao") return "rao";
  return cast.find((c) => c !== asker) ?? asker;
}

/**
 * The messages so far. It stops at a question until it is answered, and after the reaction to an answer
 * until the student presses Next (`advanced` = how many times Next was pressed).
 */
function buildTimeline(script: Beat[], answers: (number | null)[], advanced: number, cast: CastId[]): { msgs: Msg[]; complete: boolean } {
  const msgs: Msg[] = [];
  let q = 0;
  for (const beat of script) {
    if ("say" in beat) {
      msgs.push({ kind: "say", who: beat.say, text: beat.text, mood: beat.mood ?? "neutral", board: beat.board });
      continue;
    }
    const qi = q++;
    msgs.push({ kind: "say", who: beat.ask, text: beat.text, mood: "thinking", board: beat.board, ask: qi });
    const a = answers[qi];
    if (a == null) return { msgs, complete: false };
    const ok = a === beat.answer;
    msgs.push({ kind: "me", text: beat.options[a], ok, board: beat.then });
    if (ok) {
      msgs.push({ kind: "say", who: beat.ask, text: beat.yes ?? `That’s it! ${beat.why}`, mini: "Yes! That’s it! ✓", mood: "happy", tone: "ok", react: "jump", why: beat.why });
    } else {
      msgs.push({ kind: "say", who: beat.ask, text: "Hmm, I’m not sure that’s right…", mini: "Hmm…?", mood: "confused", react: "scratch" });
      const ex = explainerFor(beat.ask, cast, beat.explainer);
      msgs.push({
        kind: "say",
        who: ex,
        text: `You chose “${beat.options[a]}”, but the answer is “${beat.options[beat.answer]}”. Why: ${beat.why}`,
        mini: `It’s “${beat.options[beat.answer]}”.`,
        mood: "neutral",
        moods: { [beat.ask]: "thinking" },
        tone: "bad",
      });
    }
    if (qi >= advanced) return { msgs, complete: false };
  }
  return { msgs, complete: true };
}

/** A short version of a line for the speech bubble above a character's head. */
function short(text: string) {
  const s = text.replace(/\s+/g, " ").trim();
  const first = s.match(/^.+?[.!?…](?=\s|$)/)?.[0] ?? s;
  return first.length <= 44 ? first : `${first.slice(0, 42).replace(/\s+\S*$/, "")}…`;
}

/* ----------------------------------------------------------------- the sentence card */

function SentenceBoard({ b, instant }: { b: Board; instant: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const chipRefs = useRef(new Map<string, HTMLSpanElement>());
  const seenChips = useRef(new Set<string>());
  const [paths, setPaths] = useState<string[]>([]);
  const wordsKey = b.words.map((w) => w.t + (w.was ?? "") + (w.box ?? "") + (w.lens ? "@" : "")).join("|") + (b.email ? JSON.stringify(b.email) : "");
  const arrowsKey = JSON.stringify(b.arrows ?? []) + wordsKey;

  // Arrows: measured from the word boxes, re-measured when the card resizes.
  useLayoutEffect(() => {
    const host = wrap.current;
    if (!host || !b.arrows?.length) {
      setPaths([]);
      return;
    }
    const measure = () => {
      const base = host.getBoundingClientRect();
      setPaths(
        (b.arrows ?? []).map(({ from, to }) => {
          const fa = refs.current[from]?.getBoundingClientRect();
          const ta = refs.current[to]?.getBoundingClientRect();
          if (!fa || !ta) return "";
          const sx = fa.left + fa.width / 2 - base.left;
          const sy = fa.top - base.top + 1;
          const ex = ta.left + ta.width / 2 - base.left;
          const ey = ta.top - base.top + 1;
          const lift = Math.min(28, 14 + Math.abs(ex - sx) / 10);
          return `M ${sx} ${sy} C ${sx} ${sy - lift}, ${ex} ${ey - lift}, ${ex} ${ey}`;
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [arrowsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Flying chips: a chip that is new in a box starts where its word is in the sentence and flies into the box.
  useLayoutEffect(() => {
    const now = new Set<string>();
    chipRefs.current.forEach((el, key) => {
      now.add(key);
      if (seenChips.current.has(key) || instant) return;
      const i = Number(key.split(":")[1]);
      const from = refs.current[i]?.getBoundingClientRect();
      const to = el.getBoundingClientRect();
      if (!from || !to.width) return;
      el.style.setProperty("--fx", `${from.left + from.width / 2 - (to.left + to.width / 2)}px`);
      el.style.setProperty("--fy", `${from.top + from.height / 2 - (to.top + to.height / 2)}px`);
      el.classList.remove("is-fly");
      void el.offsetWidth;
      el.classList.add("is-fly");
    });
    seenChips.current = now;
  }, [wordsKey, instant]);

  // A long sentence card scrolls inside itself: keep the word being discussed (or just answered) in view.
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const c = card.current;
    if (!c || c.scrollHeight <= c.clientHeight + 1) return;
    // A sent email is shown from the top, so the title bar with “Sent ✓” and the whole email can be read.
    if (b.email?.sent) {
      c.scrollTop = 0;
      return;
    }
    const focus = c.querySelector(".en-sc-new, .en-sc-w.is-glow, .en-sc-w.is-bad, .en-sc-w.is-clue, .en-sc-w.is-lens, .en-sc-mline.is-glow, .en-sc-mline.is-enter");
    if (!focus) return;
    const r = focus.getBoundingClientRect();
    const cr = c.getBoundingClientRect();
    // Leave room for the arrow above and the badge below, and centre the word when it is out of that zone.
    if (r.top < cr.top + 28 || r.bottom + 24 > cr.bottom) c.scrollTop += r.top - cr.top - Math.max(28, (cr.height - r.height) / 2 - 8);
  }, [wordsKey]);

  const boxOf = (id?: string) => b.boxes?.find((x) => x.id === id);
  if (b.email) return <EmailCard b={b} cardRef={card} />;
  const hasTags = b.words.some((w) => w.box || w.tag);
  return (
    <div ref={card} className="en-sc-board" aria-live="polite">
      {b.label ? <span className="en-sc-board-label">{b.label}</span> : null}
      <div ref={wrap} className={`en-sc-sentence${b.arrows?.length ? " has-arrows" : ""}${hasTags ? " has-tags" : ""}${b.para ? " is-para" : ""}${b.words.some((w) => w.lens) ? " is-focus" : ""}${b.sweep ? " is-sweep" : ""}`}>
        {b.words.map((w, i) => {
          const bx = boxOf(w.box);
          const tone = w.tone ?? bx?.tone;
          const tag = w.tag ?? bx?.label;
          const cls = [
            "en-sc-w",
            w.glow ? "is-glow" : "",
            w.box ? "is-boxed" : "",
            w.bad ? "is-bad" : "",
            w.blank ? "is-blank" : "",
            w.role ? "is-role" : "",
            w.clue ? "is-clue" : "",
            w.enter ? "is-enter" : "",
            w.lens ? "is-lens" : "",
            tone ? `en-sc-t${tone}` : "",
            b.build ? "is-build" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <Fragment key={`${i}:${w.t}:${w.box ?? ""}:${w.bad ? 1 : 0}:${w.was ?? ""}:${w.glow ? 1 : 0}:${w.role ?? ""}:${w.clue ? 1 : 0}`}>
              <span
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={cls}
                style={b.build ? { animationDelay: `${Math.min(i, 14) * 50}ms` } : undefined}
              >
                {w.was ? (
                  <span className="en-sc-swap">
                    <span className="en-sc-old">{w.was}</span>
                    <span className="en-sc-new">{w.t}</span>
                  </span>
                ) : (
                  w.t
                )}
                {w.role ? <small className="en-sc-role">{w.role}</small> : null}
                {tag && (w.box || w.tag) ? <small className={`en-sc-tag${tone ? ` en-sc-t${tone}` : ""}`}>{tag}</small> : null}
              </span>{" "}
            </Fragment>
          );
        })}
        {paths.length ? (
          <svg className="en-sc-arrows" aria-hidden="true">
            <defs>
              <marker id="en-sc-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 Z" fill="currentColor" />
              </marker>
            </defs>
            {paths.map((d, i) => (d ? <path key={d + i} d={d} className={instant ? "" : "is-draw"} markerEnd="url(#en-sc-head)" pathLength={1} /> : null))}
          </svg>
        ) : null}
      </div>
      {b.boxes?.length ? (
        <div className="en-sc-boxes">
          {b.boxes.map((box) => {
            const moved = b.words.map((w, i) => ({ w, i })).filter(({ w }) => w.box === box.id);
            return (
              <div key={box.id} className={`en-sc-box en-sc-t${box.tone}`}>
                <b>{box.label}</b>
                <span className="en-sc-chips">
                  {(box.items ?? []).map((t, i) => (
                    <span key={`s${i}${t}`} className="en-sc-chip">
                      {t}
                    </span>
                  ))}
                  {moved.map(({ w, i }) => {
                    const key = `${box.id}:${i}:${strip(w.t)}`;
                    return (
                      <span
                        key={key}
                        ref={(el) => {
                          if (el) chipRefs.current.set(key, el);
                          else chipRefs.current.delete(key);
                        }}
                        className="en-sc-chip is-moved"
                      >
                        {strip(w.t)}
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** The email compose window: lines appear one by one in their colour, with a small label for each part. */
function EmailCard({ b, cardRef }: { b: Board; cardRef: React.RefObject<HTMLDivElement | null> }) {
  const mail = b.email!;
  return (
    <div ref={cardRef} className="en-sc-board is-mail" aria-live="polite">
      <div className={`en-sc-mail${mail.sent ? " is-sent" : ""}`}>
        <div className="en-sc-mail-bar">
          <i />
          <i />
          <i />
          <span>{b.label ?? "New message"}</span>
          {mail.sent ? (
            <>
              <span className="en-sc-plane" aria-hidden="true">
                ✈
              </span>
              <b className="en-sc-sent">Sent ✓</b>
            </>
          ) : null}
        </div>
        <div className="en-sc-mail-body">
          {mail.lines.map((l, i) => (
            <p key={`${i}:${l.text}:${l.tone ?? ""}:${l.glow ? 1 : 0}`} className={["en-sc-mline", l.tone ? `en-sc-t${l.tone}` : "", l.enter ? "is-enter" : "", l.glow ? "is-glow" : ""].filter(Boolean).join(" ")}>
              {l.role ? <small className="en-sc-mrole">{l.role}</small> : null}
              {l.was ? (
                <span className="en-sc-swap">
                  <span className="en-sc-old">{l.was}</span>
                  <span className="en-sc-new">{l.text}</span>
                </span>
              ) : (
                l.text
              )}
            </p>
          ))}
        </div>
      </div>
      {b.boxes?.length ? (
        <div className="en-sc-boxes">
          {b.boxes.map((box) => (
            <div key={box.id} className={`en-sc-box en-sc-t${box.tone}`}>
              <b>{box.label}</b>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- the scene */

const LETTERS = "ABCDEFGH";

export function ScenePlayer({
  topicId,
  conceptId,
  title,
  place,
  time,
  cast,
  script,
  end,
  challenges,
  startProp,
  voice = true,
  extra,
}: {
  topicId: TopicId;
  conceptId: string;
  title: string;
  place: Place;
  time: string;
  cast: CastId[];
  script: Beat[];
  /** The end-card line: `great` when the student got almost everything right, `keep` otherwise. */
  end: { who: CastId; great: string; keep: string };
  challenges: Challenge[];
  /** The scene's prop before the first sentence card arrives (e.g. "dim"). */
  startProp?: string;
  /** Offer the 🔊 Sound toggle (on for every English scene; pass false to hide it): lines are read aloud with the browser's built-in speech. */
  voice?: boolean;
  /** Optional hands-on panel shown between the scene and the practice (not used by the JOY English scenes). */
  extra?: ReactNode;
}) {
  const asks = script.filter((b): b is Extract<Beat, { ask: CastId }> => "ask" in b);
  const [answers, setAnswers] = useState<(number | null)[]>(() => asks.map(() => null));
  const [advanced, setAdvanced] = useState(0);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [instant, setInstant] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const lock = useRef(false);
  const chat = useRef<HTMLDivElement>(null);
  // Sound: off by default, remembered across topics. `spoken` = how many messages have had their turn to
  // be read; `voiceBusy` holds the next bubble back until the voice finishes; `talkIdx` moves that mouth.
  const voiceOK = voice && canSpeak();
  const [soundOn, setSoundOn] = useState(() => voiceOK && readSoundPref());
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [talkIdx, setTalkIdx] = useState<number | null>(null);
  const [spoken, setSpoken] = useState(0);

  const { msgs, complete } = useMemo(() => buildTimeline(script, answers, advanced, cast), [script, answers, advanced, cast]);
  const visible = msgs.slice(0, shown);
  const allShown = shown >= msgs.length;
  const answered = answers.filter((a) => a != null).length;
  const score = answers.filter((a, i) => a === asks[i].answer).length;
  const done = complete && allShown;

  // Reveal the next message: typing dots first, then the bubble. Instant mode shows everything at once.
  useEffect(() => {
    if (shown >= msgs.length) return;
    // With sound on, the next bubble waits until the current line has been read (Skip ends the wait).
    if (soundOn && !instant && (voiceBusy || spoken < shown)) return;
    if (instant) {
      setTyping(false);
      setShown(msgs.length);
      return;
    }
    const next = msgs[shown];
    if (next.kind === "me") {
      const t = window.setTimeout(() => setShown((s) => s + 1), 60);
      return () => window.clearTimeout(t);
    }
    const gap = window.setTimeout(() => setTyping(true), 220);
    const wait = Math.min(1100, 420 + next.text.length * 8);
    const show = window.setTimeout(() => {
      setTyping(false);
      setShown((s) => s + 1);
    }, 220 + wait);
    return () => {
      window.clearTimeout(gap);
      window.clearTimeout(show);
    };
  }, [shown, msgs, instant, soundOn, voiceBusy, spoken]);

  // The chat scrolls inside its own box, never the page.
  useEffect(() => {
    const el = chat.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: instant ? "auto" : "smooth" });
  }, [shown, typing, instant]);

  /** For a question line: the key words glowing on the sentence card, read slowly (or named at the end). */
  function keysFor(i: number): string[] {
    const m = msgs[i];
    if (m.kind !== "say" || m.ask == null) return [];
    let b: Board | undefined;
    for (let k = 0; k <= i; k++) b = msgs[k].board ?? b;
    return (b?.words ?? []).filter((w) => w.glow && !w.blank).map((w) => w.t.replace(/[.,!?;:”"]+$/, "").replace(/^[“"]/, ""));
  }
  /** Read message `i` aloud. `advance`: it is its turn in the conversation (not a 🔁 repeat). */
  function readLine(i: number, advance: boolean) {
    const m = msgs[i];
    if (m?.kind !== "say") return;
    // After a correct answer, the Why explanation is read too when the character’s own line does not include it.
    const why = m.why && !m.text.includes(m.why) ? ` Why: ${m.why}` : "";
    speak(
      m.who,
      m.text + why,
      () => {
        setVoiceBusy(false);
        setTalkIdx(null);
        if (advance) setSpoken((s) => Math.max(s, i + 1));
      },
      keysFor(i),
    );
    setVoiceBusy(true);
    setTalkIdx(i);
  }

  // Each character line is read as it appears; the student's own replies are not.
  useEffect(() => {
    if (!soundOn || voiceBusy || spoken >= shown) return;
    if (msgs[spoken]?.kind !== "say") {
      setSpoken((s) => s + 1);
      return;
    }
    readLine(spoken, true);
  }, [soundOn, voiceBusy, spoken, shown, msgs]); // eslint-disable-line react-hooks/exhaustive-deps

  // Moving to another concept, or leaving the page, stops the voice at once.
  useEffect(() => {
    if (!voiceOK) return;
    window.addEventListener("pagehide", stopSpeech);
    return () => {
      window.removeEventListener("pagehide", stopSpeech);
      stopSpeech();
    };
  }, [voiceOK, conceptId]);

  function toggleSound() {
    if (soundOn) {
      stopSpeech();
      setSoundOn(false);
      writeSoundPref(false);
      return;
    }
    writeSoundPref(true);
    setSoundOn(true);
    // Start with the latest character line on screen, so the student hears something straight away.
    let last = shown;
    for (let k = shown - 1; k >= 0; k--) {
      if (msgs[k].kind === "say") {
        last = k;
        break;
      }
    }
    setSpoken(last);
  }
  function toggleSkip() {
    if (!instant) {
      stopSpeech();
      setSpoken((s) => Math.max(s, msgs.length));
    }
    setInstant((v) => !v);
  }

  // The question on screen = the latest question asked so far.
  let cur: number | null = null;
  let currentBoard: Board | undefined;
  const moods: Record<string, Mood> = Object.fromEntries(cast.map((c) => [c, "neutral"]));
  const reacts: Partial<Record<CastId, { kind: Reaction; at: number }>> = {};
  let speaking: CastId | null = null;
  let line = "";
  for (let i = 0; i < visible.length; i++) {
    const m = visible[i];
    if (m.board) currentBoard = m.board;
    if (m.kind !== "say") continue;
    if (m.ask != null) cur = m.ask;
    moods[m.who] = m.mood;
    if (m.react) reacts[m.who] = { kind: m.react, at: i };
    else delete reacts[m.who];
    for (const [k, v] of Object.entries(m.moods ?? {})) {
      moods[k] = v as Mood;
      delete reacts[k as CastId];
    }
    speaking = m.who;
    line = m.mini ?? short(m.text);
  }
  const nextMsg = !allShown ? msgs[shown] : null;
  const nextWho = nextMsg?.kind === "say" ? nextMsg.who : null;
  if (typing && nextWho) {
    speaking = nextWho;
    line = "…";
  }

  const ask = cur != null ? asks[cur] : null;
  const picked = cur != null ? answers[cur] : null;
  const waiting = cur != null && picked == null && allShown;
  const showAnswer = ask != null && cur != null && (picked == null ? waiting : advanced <= cur);
  const canNext = cur != null && picked != null && advanced <= cur;
  const order = ask ? displayOrder(ask.text + ask.options.join("|"), ask.options.length) : [];
  const shortOpts = !!ask && ask.options.length >= 4 && ask.options.every((o) => o.length <= 14);
  // Whole-sentence options (email lines, paragraph sentences) use a smaller font so all of them fit.
  const longOpts = !!ask && ask.options.some((o) => o.length > 110);
  const qNumber = done ? asks.length : Math.min((cur ?? -1) + 1 + (cur != null && advanced > cur ? 1 : 0), asks.length) || 1;

  // On a short screen the bottom panel may scroll: keep the options, the Why panel and Next in view.
  const right = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = right.current;
    if (!el || el.scrollHeight <= el.clientHeight + 1) return;
    // While asking, line up the top of the options; after answering, keep options + Why + Next in view if they
    // fit, otherwise show the bottom (the Why panel and Next).
    const ans = el.querySelector<HTMLElement>(".en-sc-answer");
    const top = ans ? ans.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 4 : el.scrollHeight;
    const fits = el.scrollHeight - top <= el.clientHeight + 1;
    el.scrollTo({ top: picked == null || fits ? top : el.scrollHeight, behavior: instant ? "auto" : "smooth" });
  }, [cur, picked, showAnswer, done, instant, shown]);

  function reply(option: number) {
    if (!waiting || cur == null || lock.current) return;
    lock.current = true;
    stopSpeech();
    const qi = cur;
    setAnswers((a) => a.map((x, i) => (i === qi ? option : x)));
    window.setTimeout(() => (lock.current = false), 200);
  }
  function next() {
    if (!canNext) return;
    stopSpeech();
    setAdvanced((a) => a + 1);
  }

  const prop = currentBoard?.prop ?? (currentBoard ? undefined : startProp);
  const act = currentBoard?.act;

  return (
    <>
      <section className={`en-sc${instant ? " is-instant" : ""}`} aria-label={`Scene: ${title}`}>
        <header className="en-sc-top">
          <span className="en-sc-count">{done ? `All ${asks.length} answered` : `Question ${qNumber} of ${asks.length}`}</span>
          <span className="en-sc-bar" role="progressbar" aria-valuemin={0} aria-valuemax={asks.length} aria-valuenow={answered} aria-label="Questions answered">
            <span style={{ width: `${(answered / asks.length) * 100}%` }} />
          </span>
          {voiceOK ? (
            <button type="button" className={`en-sc-skip en-sc-sound${soundOn ? " is-on" : ""}`} onClick={toggleSound} aria-pressed={soundOn} aria-label="Sound: read the conversation aloud">
              <span aria-hidden="true">{soundOn ? "🔊" : "🔈"}</span>
              <span className="en-sc-sound-word"> Sound</span>
            </button>
          ) : null}
          <button type="button" className="en-sc-skip" onClick={toggleSkip} aria-pressed={instant}>
            {instant ? (
              <>
                ▶ Play<span className="en-sc-wide"> animations</span>
              </>
            ) : (
              <>
                ⏭ Skip<span className="en-sc-wide"> animation</span>
              </>
            )}
          </button>
        </header>

        <div className="en-sc-body">
          <div className="en-sc-left">
            <div className={`en-sc-stage${speaking ? " has-speaker" : ""}`}>
              <PlaceArt place={place} prop={prop} />
              <span className="en-sc-where">
                {PLACE_LABEL[place]} · {time}
              </span>
              <div className="en-sc-cast">
                {cast.map((c, ci) => {
                  const r = reacts[c];
                  const cls = ["en-sc-actor", speaking === c ? "is-speaking" : "", ci === 0 ? "is-first" : "", ci === cast.length - 1 ? "is-last" : ""].filter(Boolean).join(" ");
                  return (
                    <figure key={c} className={cls}>
                      {speaking === c && line ? (
                        <span key={`${shown}-${typing ? 1 : 0}`} className="en-sc-mini" aria-hidden="true">
                          {line}
                        </span>
                      ) : null}
                      <span key={speaking === c ? `s${shown}` : "q"} className={`en-sc-actor-av${r ? ` is-${r.kind}` : ""}`}>
                        <Avatar who={c} mood={moods[c]} size={100} talking={talkIdx != null && msgs[talkIdx]?.kind === "say" && (msgs[talkIdx] as { who: CastId }).who === c} />
                        {r?.kind === "jump" ? (
                          <span key={`j${r.at}`} className="en-sc-sparkle" aria-hidden="true">
                            ✦
                          </span>
                        ) : null}
                        {r?.kind === "scratch" ? (
                          <span key={`q${r.at}`} className="en-sc-huh" aria-hidden="true">
                            ?
                          </span>
                        ) : null}
                        {act?.who === c ? (
                          <span className="en-sc-item">
                            <Prop item={act.item} />
                          </span>
                        ) : null}
                      </span>
                      <figcaption>{CAST[c].name}</figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>

            <div ref={chat} className="en-sc-chat" role="log" aria-live="polite">
              {visible.map((m, i) =>
                m.kind === "me" ? (
                  <div key={i} className="en-sc-row is-me">
                    <p className={`en-sc-bubble is-me ${m.ok ? "is-ok" : "is-bad"}`}>
                      {m.text}
                      <span className="en-sc-mark" aria-label={m.ok ? "correct" : "not correct"}>
                        {m.ok ? "✓" : "✕"}
                      </span>
                    </p>
                  </div>
                ) : (
                  <div key={i} className="en-sc-row">
                    <Avatar who={m.who} mood={m.mood} size={32} title={CAST[m.who].name} />
                    <p className={`en-sc-bubble${m.tone ? ` is-${m.tone}` : ""}${m.ask != null ? " is-ask" : ""}${talkIdx === i ? " is-reading" : ""}`}>
                      {soundOn ? (
                        <button type="button" className="en-sc-repeat" onClick={() => readLine(i, false)} aria-label={`Hear ${CAST[m.who].name} again`} title="Repeat">
                          <span aria-hidden="true">🔁</span>
                        </button>
                      ) : null}
                      <b className="en-sc-name" style={{ color: CAST[m.who].color }}>
                        {CAST[m.who].name}
                      </b>
                      {m.text}
                    </p>
                  </div>
                ),
              )}
              {typing && nextWho ? (
                <div className="en-sc-row">
                  <Avatar who={nextWho} mood={moods[nextWho]} size={32} />
                  <p className="en-sc-bubble is-typing" aria-label={`${CAST[nextWho].name} is typing`}>
                    <i />
                    <i />
                    <i />
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div ref={right} className="en-sc-right">
            {currentBoard ? <SentenceBoard b={currentBoard} instant={instant} /> : <div className="en-sc-board is-empty">The sentence will appear here.</div>}

            <div className="en-sc-answer">
              {done ? (
                <div className="en-sc-end" role="status">
                  <Avatar who={end.who} mood="happy" size={60} />
                  <div>
                    <strong>
                      Scene complete! You got {score}/{asks.length}
                    </strong>
                    <p>
                      <b style={{ color: CAST[end.who].color }}>{CAST[end.who].name}:</b> {score >= asks.length - 1 ? end.great : end.keep}
                    </p>
                  </div>
                </div>
              ) : showAnswer && ask ? (
                <>
                  <p className="en-sc-q">
                    <b style={{ color: CAST[ask.ask].color }}>{CAST[ask.ask].name}:</b> {ask.text}
                  </p>
                  <div className={`en-sc-opts${shortOpts ? " is-short" : ""}${longOpts ? " is-long" : ""}${picked != null ? " is-done" : ""}`} role="group" aria-label={ask.text}>
                    {order.map((oi, k) => {
                      const state = picked == null ? "" : oi === ask.answer ? " is-right" : oi === picked ? " is-wrong" : " is-dim";
                      return (
                        <button key={oi} type="button" className={`en-sc-opt${state}`} onClick={() => reply(oi)} disabled={picked != null} aria-pressed={picked === oi}>
                          <span className="en-sc-key">{LETTERS[k]}</span>
                          <span className="en-sc-opt-text">{ask.options[oi]}</span>
                          {state === " is-right" ? <span className="en-sc-opt-mark">✓</span> : state === " is-wrong" ? <span className="en-sc-opt-mark">✕</span> : null}
                        </button>
                      );
                    })}
                  </div>
                  {picked != null ? (
                    <p className={`en-sc-why ${picked === ask.answer ? "is-ok" : "is-bad"}`} role="status">
                      {picked === ask.answer ? (
                        <>
                          <b>Correct!</b> Why: {ask.why}
                        </>
                      ) : (
                        <>
                          You chose “{ask.options[picked]}”, but the answer is “{ask.options[ask.answer]}”. <b>Why:</b> {ask.why}
                        </>
                      )}
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="en-sc-wait">
                  <span className="en-sc-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  Listen to the conversation — your question appears here.
                </p>
              )}
            </div>

            <div className="en-sc-nextrow">
              {canNext ? (
                <button type="button" className="en-sc-next" onClick={next}>
                  Next ▶
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      {extra}
      <PracticeDock topicId={topicId} conceptId={conceptId} revealed={answered > 0} items={challenges} />
    </>
  );
}
