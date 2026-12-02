import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/* ------------------------------------------------------------------------------------------------
 * Shared parts for the Communicative English demos.
 * Parts of speech and sentence parts use the site's teal and its tints (tones 1 to 4), always with a
 * written label, so the colour is never the only clue. Green (--good) is used only for correct and
 * red (--bad) only for wrong.
 * ---------------------------------------------------------------------------------------------- */

export type Tone = 1 | 2 | 3 | 4;

/** One word or phrase on the stage, with an optional small label under it. */
export function Word({
  children,
  tone,
  tag,
  state,
  dim,
  onClick,
  pressed,
  title,
}: {
  children: ReactNode;
  tone?: Tone;
  tag?: string;
  state?: "ok" | "bad" | "on" | "clue" | null;
  dim?: boolean;
  onClick?: () => void;
  pressed?: boolean;
  title?: string;
}) {
  const cls = ["en-w", tone ? `en-t${tone}` : "", state ? `is-${state}` : "", dim ? "is-dim" : "", onClick ? "is-tap" : ""].filter(Boolean).join(" ");
  const body = (
    <>
      <span className="en-w-text">{children}</span>
      {tag ? <small className="en-w-tag">{tag}</small> : null}
    </>
  );
  if (onClick) {
    return (
      <button type="button" className={cls} onClick={onClick} aria-pressed={pressed} title={title}>
        {body}
      </button>
    );
  }
  return (
    <span className={cls} title={title}>
      {body}
    </span>
  );
}

/** A sentence on the stage: large text that wraps. */
export function Line({ children, state, label }: { children: ReactNode; state?: "ok" | "bad" | null; label?: string }) {
  return (
    <p className={state ? `en-line is-${state}` : "en-line"} aria-label={label}>
      {children}
    </p>
  );
}

/** ✓ / ✕ message under the stage sentence. */
export function Verdict({ ok, children }: { ok: boolean | null; children: ReactNode }) {
  if (ok == null) return <p className="en-verdict">{children}</p>;
  return (
    <p className={ok ? "en-verdict is-ok" : "en-verdict is-bad"} role="status">
      <strong aria-hidden="true">{ok ? "✓" : "✕"}</strong> {children}
    </p>
  );
}

/** The key of colours used on the stage. */
export function Legend({ items }: { items: { tone: Tone; label: string }[] }) {
  return (
    <p className="en-legend">
      {items.map((item) => (
        <span key={item.label} className={`en-legend-item en-t${item.tone}`}>
          {item.label}
        </span>
      ))}
    </p>
  );
}

export const countWords = (text: string) => text.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;

export const escapeRe = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Marks every `marks` phrase inside `text` (whole words, case-insensitive). */
export function Marked({ text, marks, className = "en-mark" }: { text: string; marks: string[]; className?: string }) {
  const usable = marks.filter(Boolean);
  if (!usable.length) return <>{text}</>;
  const pattern = new RegExp(`(\\b(?:${usable.map(escapeRe).join("|")})\\b)`, "gi");
  return (
    <>
      {text.split(pattern).map((piece, index) =>
        index % 2 === 1 ? (
          <mark key={index} className={className}>
            {piece}
          </mark>
        ) : (
          piece
        ),
      )}
    </>
  );
}

/* ------------------------------------------------------------------------ drag (pointer) */

/**
 * Pointer dragging that works with a mouse, a pen and touch. A short press without movement is a tap.
 * Drop targets carry `data-drop="<id>"`.
 */
export function useDrag(onDrop: (item: string, target: string) => void, onTap: (item: string) => void) {
  const item = useRef<string | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const dropped = useRef(false);
  const [ghost, setGhost] = useState<{ label: string; x: number; y: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const targetAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null;

  function bind(id: string, label: string) {
    return {
      onPointerDown(event: ReactPointerEvent<HTMLElement>) {
        if (event.button !== 0) return;
        dropped.current = false;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // The drop still uses the pointer position.
        }
        item.current = id;
        start.current = { x: event.clientX, y: event.clientY };
      },
      onPointerMove(event: ReactPointerEvent<HTMLElement>) {
        if (item.current !== id) return;
        const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y);
        if (moved < 6 && !ghost) return;
        setGhost({ label, x: event.clientX, y: event.clientY });
        setOver(targetAt(event.clientX, event.clientY));
      },
      onPointerUp(event: ReactPointerEvent<HTMLElement>) {
        if (item.current !== id) return;
        const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y);
        const target = targetAt(event.clientX, event.clientY);
        item.current = null;
        setGhost(null);
        setOver(null);
        if (moved >= 6) {
          // A drag: the click that follows is not a tap.
          dropped.current = true;
          if (target) onDrop(id, target);
        }
      },
      onPointerCancel() {
        item.current = null;
        setGhost(null);
        setOver(null);
      },
      /** A tap, a click or Enter/Space on the focused chip. */
      onClick() {
        if (dropped.current) {
          dropped.current = false;
          return;
        }
        onTap(id);
      },
    };
  }

  const ghostNode = ghost ? (
    <span className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
      {ghost.label}
    </span>
  ) : null;

  return { bind, over, ghostNode };
}

/* ------------------------------------------------------------------------ paragraph with blanks */

/** `cap` shows the placed word with a capital letter (the blank starts a sentence). */
export type BlankSpec = { id: string; answer: string; job: string; cap?: boolean };

const capFirst = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * Text with blanks and a word bank. Tap a word to put it into the active blank (shown with a teal ring),
 * or drag it onto any blank. Tap a filled blank to send its word back and make that blank active.
 * Each blank is checked as soon as it is filled.
 */
export function BlankText({
  parts,
  blanks,
  bank,
  filled,
  onFill,
  showJob = true,
}: {
  parts: (string | { blank: string })[];
  blanks: BlankSpec[];
  bank: string[];
  filled: Record<string, string | null>;
  onFill: (next: Record<string, string | null>) => void;
  showJob?: boolean;
}) {
  const firstEmpty = blanks.find((blank) => !filled[blank.id])?.id ?? null;
  const [picked, setPicked] = useState<string | null>(null);
  const active = picked && !filled[picked] ? picked : firstEmpty;
  const used = new Set(Object.values(filled).filter(Boolean) as string[]);
  const free = bank.filter((word) => !used.has(word));
  const byId = Object.fromEntries(blanks.map((blank) => [blank.id, blank]));

  function put(word: string, blankId: string | null) {
    if (!blankId) return;
    const next = { ...filled };
    for (const key of Object.keys(next)) if (next[key] === word) next[key] = null;
    next[blankId] = word;
    onFill(next);
    setPicked(null);
  }

  const { bind, over, ghostNode } = useDrag(
    (word, target) => put(word, target),
    (word) => put(word, active),
  );

  return (
    <div className="en-blanks">
      <p className="en-para">
        {parts.map((part, index) => {
          if (typeof part === "string") return <span key={index}>{part}</span>;
          const blank = byId[part.blank];
          const word = filled[blank.id];
          const ok = word ? word.toLowerCase() === blank.answer.toLowerCase() : null;
          const cls = ["en-blank", word ? (ok ? "is-ok" : "is-bad") : "", active === blank.id && !word ? "is-active" : "", over === blank.id ? "is-over" : ""]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={index}
              type="button"
              data-drop={blank.id}
              className={cls}
              aria-label={word ? `Blank ${blank.id}: ${word}${ok ? ", correct" : ", wrong"}. Tap to remove.` : `Blank ${blank.id}, empty`}
              onClick={() => {
                if (word) {
                  onFill({ ...filled, [blank.id]: null });
                }
                setPicked(blank.id);
              }}
            >
              <span className="en-blank-id">({blank.id})</span>
              <span className="en-blank-word">{word ? (blank.cap ? capFirst(word) : word) : "____"}</span>
              {word && showJob ? <small className="en-blank-job">{ok ? `✓ ${blank.job}` : "✕ try another"}</small> : null}
            </button>
          );
        })}
      </p>
      <div className="en-bank" aria-label="Word box">
        <span className="field-label">Box · tap or drag</span>
        <div className="en-bank-words">
          {free.length ? (
            free.map((word) => (
              <button key={word} type="button" className="drag-chip en-chip" {...bind(word, word)}>
                {word}
              </button>
            ))
          ) : (
            <span className="panel-note">All words are used. Tap a blank to take its word back.</span>
          )}
        </div>
      </div>
      {ghostNode}
    </div>
  );
}

/* ------------------------------------------------------------------------ reorder cards */

/**
 * Cards in a row (or a column) that can be reordered: drag a card onto another, tap two cards to swap
 * them, or use the arrow buttons. `onChange` receives the new order.
 */
export function Sortable({
  items,
  onChange,
  render,
  label,
  column = false,
  states = {},
}: {
  items: string[];
  onChange: (next: string[]) => void;
  render: (id: string, index: number) => ReactNode;
  label: string;
  column?: boolean;
  states?: Record<string, "ok" | "bad" | undefined>;
}) {
  const [drag, setDrag] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const skip = useRef<string | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }
  function swap(a: string, b: string) {
    const next = [...items];
    const i = next.indexOf(a);
    const j = next.indexOf(b);
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <ol className={column ? "en-sort is-column" : "en-sort"} aria-label={label}>
      {items.map((id, index) => (
        <li key={id} data-sort={id} className={[drag === id ? "is-drag" : "", selected === id ? "is-selected" : "", states[id] ? `is-${states[id]}` : ""].filter(Boolean).join(" ")}>
          <button
            type="button"
            className="en-sort-card"
            aria-pressed={selected === id}
            aria-label={`Position ${index + 1}. Tap two cards to swap them, or use the arrow keys.`}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch {
                // Reordering still follows the pointer position.
              }
              start.current = { x: event.clientX, y: event.clientY };
              moved.current = false;
              skip.current = null;
              setDrag(id);
            }}
            onPointerMove={(event) => {
              if (drag !== id) return;
              if (Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 6) moved.current = true;
              if (!moved.current) return;
              const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-sort]")?.dataset.sort;
              if (!target || target === id) {
                skip.current = null;
                return;
              }
              if (target === skip.current) return;
              skip.current = target;
              move(items.indexOf(id), items.indexOf(target));
            }}
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
            onClick={() => {
              if (moved.current) {
                moved.current = false;
                setSelected(null);
                return;
              }
              if (selected == null) setSelected(id);
              else if (selected === id) setSelected(null);
              else {
                swap(selected, id);
                setSelected(null);
              }
            }}
            onKeyDown={(event) => {
              const back = column ? "ArrowUp" : "ArrowLeft";
              const forward = column ? "ArrowDown" : "ArrowRight";
              if (event.key === back) {
                event.preventDefault();
                move(index, index - 1);
              } else if (event.key === forward) {
                event.preventDefault();
                move(index, index + 1);
              }
            }}
          >
            {render(id, index)}
          </button>
          <span className="en-sort-moves">
            {index > 0 ? (
              <button type="button" aria-label="Move earlier" onClick={() => move(index, index - 1)}>
                {column ? "▲" : "◀"}
              </button>
            ) : (
              <span />
            )}
            {index < items.length - 1 ? (
              <button type="button" aria-label="Move later" onClick={() => move(index, index + 1)}>
                {column ? "▼" : "▶"}
              </button>
            ) : (
              <span />
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------------ sort into groups */

export type SortItem = { id: string; label: string; group: string };

/**
 * Items to sort into groups. The first unsorted item is picked; tap a group (or drag an item onto it)
 * to place it. Each placed item is checked at once. Tap a placed item to send it back.
 */
export function GroupSorter({
  items,
  groups,
  placed,
  onPlace,
}: {
  items: SortItem[];
  groups: { id: string; label: string; tone: Tone; hint?: string }[];
  placed: Record<string, string | null>;
  onPlace: (next: Record<string, string | null>) => void;
}) {
  const left = items.filter((item) => !placed[item.id]);
  const [picked, setPicked] = useState<string | null>(null);
  const current = picked && !placed[picked] ? picked : left[0]?.id ?? null;
  const byId = Object.fromEntries(items.map((item) => [item.id, item]));

  function put(itemId: string, groupId: string) {
    onPlace({ ...placed, [itemId]: groupId });
    setPicked(null);
  }
  const { bind, over, ghostNode } = useDrag(
    (itemId, groupId) => put(itemId, groupId),
    (itemId) => setPicked(itemId),
  );

  return (
    <div className="en-sorter">
      <div className="en-sorter-pool" aria-label="Still to sort">
        {left.length ? (
          left.map((item) => (
            <button key={item.id} type="button" className={item.id === current ? "drag-chip en-chip is-selected" : "drag-chip en-chip"} aria-pressed={item.id === current} {...bind(item.id, item.label)}>
              {item.label}
            </button>
          ))
        ) : (
          <span className="panel-note">All sorted. Tap any item in a group to try it again.</span>
        )}
      </div>
      <div className="en-groups">
        {groups.map((group) => {
          const inside = items.filter((item) => placed[item.id] === group.id);
          return (
            <div key={group.id} data-drop={group.id} className={over === group.id ? `en-group en-t${group.tone} is-over` : `en-group en-t${group.tone}`}>
              <button type="button" className="en-group-head" onClick={() => current && put(current, group.id)} aria-label={current ? `Put “${byId[current].label}” in ${group.label}` : group.label}>
                <strong>{group.label}</strong>
                {group.hint ? <small>{group.hint}</small> : null}
              </button>
              <div className="en-group-items">
                {inside.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.group === group.id ? "en-placed is-ok" : "en-placed is-bad"}
                    onClick={() => onPlace({ ...placed, [item.id]: null })}
                    aria-label={`${item.label}: ${item.group === group.id ? "correct" : "wrong"}. Tap to take it back.`}
                  >
                    <span aria-hidden="true">{item.group === group.id ? "✓" : "✕"}</span> {item.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {ghostNode}
    </div>
  );
}

/* ------------------------------------------------------------------------ word counter */

export function WordMeter({ count, min, max, label = "Words" }: { count: number; min: number; max: number; label?: string }) {
  const top = Math.max(max + 40, count);
  const inside = count >= min && count <= max;
  const state = count === 0 ? "" : inside ? "is-ok" : count > max ? "is-bad" : "";
  return (
    <div className={`en-meter ${state}`}>
      <p className="en-meter-head">
        <span className="field-label">{label}</span>
        <strong>
          {count} <small>/ {min === max ? `about ${min}` : `${min}–${max}`}</small>
        </strong>
      </p>
      <span className="en-meter-bar" role="meter" aria-valuemin={0} aria-valuemax={top} aria-valuenow={count} aria-label={`${count} words`}>
        <span className="en-meter-range" style={{ left: `${(min / top) * 100}%`, width: `${(Math.max(1, max - min) / top) * 100}%` }} />
        <span className="en-meter-fill" style={{ width: `${Math.min(100, (count / top) * 100)}%` }} />
      </span>
      <p className="panel-note">{count === 0 ? "Start typing." : inside ? "✓ Inside the range." : count < min ? `${min - count} more words to reach ${min}.` : `${count - max} words over ${max}: cut a sentence.`}</p>
    </div>
  );
}

/** A tick list. Ticked lines use the "correct" colour. */
export function Checklist({ items }: { items: { label: string; ok: boolean }[] }) {
  return (
    <ul className="en-checklist">
      {items.map((item) => (
        <li key={item.label} className={item.ok ? "is-ok" : undefined}>
          <span aria-hidden="true">{item.ok ? "✓" : "○"}</span> {item.label}
        </li>
      ))}
    </ul>
  );
}
