import "../styles/mre.css";
import { useEffect, useState, type ReactNode } from "react";
import type { CastId } from "./enCast";
import { CAST } from "./enCast";
import { canSpeak, speak, stopSpeech } from "./enVoice";

/* ------------------------------------------------------------------------------------------------
 * Hands-on panels for the Communicative English (Malla Reddy) scenes. They sit under a ScenePlayer scene
 * (its `extra` slot), in the same light style: a card with a title, a short line saying what to do, a Replay
 * button for the explaining animation, and big buttons (48px) for choices. Animations run 200–600 ms and stop
 * by themselves; prefers-reduced-motion turns them off (see mre.css).
 * ---------------------------------------------------------------------------------------------- */

/** A key that changes when Replay is pressed, so an animation can start again. */
export function useReplay(): [number, () => void] {
  const [n, setN] = useState(0);
  return [n, () => setN((v) => v + 1)];
}

export function Lab({ title, note, onReplay, children }: { title: string; note?: string; onReplay?: () => void; children: ReactNode }) {
  return (
    <section className="mre-lab" aria-label={title}>
      <header className="mre-lab-head">
        <div>
          <p className="mre-lab-kicker">Try it</p>
          <h3>{title}</h3>
        </div>
        {onReplay ? (
          <button type="button" className="mre-btn is-quiet" onClick={onReplay}>
            ↻ Replay
          </button>
        ) : null}
      </header>
      {note ? <p className="mre-lab-note">{note}</p> : null}
      {children}
    </section>
  );
}

/** Buttons in a row; `value` is the chosen one. Each is at least 48px tall. */
export function Picker<T extends string>({ label, options, value, onPick, states }: { label: string; options: { value: T; label: ReactNode }[]; value: T | null; onPick: (v: T) => void; states?: Partial<Record<T, "ok" | "bad">> }) {
  return (
    <div className="mre-picker" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className={["mre-pick", value === o.value ? "is-on" : "", states?.[o.value] ? `is-${states[o.value]}` : ""].filter(Boolean).join(" ")} aria-pressed={value === o.value} onClick={() => onPick(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A small result line: ✓ in green, ✕ in red, or a plain note. */
export function Say({ ok, children }: { ok?: boolean | null; children: ReactNode }) {
  return (
    <p className={ok == null ? "mre-say" : ok ? "mre-say is-ok" : "mre-say is-bad"} role="status" aria-live="polite">
      {ok == null ? null : <strong aria-hidden="true">{ok ? "✓ " : "✕ "}</strong>}
      {children}
    </p>
  );
}

/**
 * “🔈 Listen”: reads a long text (a model paragraph or email) aloud in a character's voice, only when pressed.
 * Pressing it again, leaving the page or opening another concept stops it.
 */
export function Listen({ who = "rao", text, label = "Listen" }: { who?: CastId; text: string; label?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeech(), []);
  if (!canSpeak()) return null;
  return (
    <button
      type="button"
      className={on ? "mre-btn mre-listen is-on" : "mre-btn mre-listen"}
      aria-pressed={on}
      onClick={() => {
        if (on) {
          stopSpeech();
          setOn(false);
          return;
        }
        setOn(true);
        speak(who, text.replace(/\n+/g, " \n"), () => setOn(false));
      }}
      title={`${CAST[who].name} reads it aloud`}
    >
      <span aria-hidden="true">{on ? "■" : "🔈"}</span> {on ? "Stop" : label}
    </button>
  );
}

/** Highlight whole words or phrases inside a text, each group in its own class. */
export function Highlight({ text, groups }: { text: string; groups: { words: string[]; cls: string }[] }) {
  const all = groups.flatMap((g) => g.words.map((w) => ({ w, cls: g.cls }))).sort((a, b) => b.w.length - a.w.length);
  if (!all.length) return <>{text}</>;
  const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![A-Za-z’'])(${all.map((x) => esc(x.w)).join("|")})(?![A-Za-z’'])`, "g");
  const clsOf = (piece: string) => all.find((x) => x.w === piece)?.cls ?? "";
  return (
    <>
      {text.split(re).map((piece, i) =>
        i % 2 === 1 ? (
          <mark key={i} className={`mre-hl ${clsOf(piece)}`}>
            {piece}
          </mark>
        ) : (
          piece
        ),
      )}
    </>
  );
}

export const words = (value: string) => value.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
