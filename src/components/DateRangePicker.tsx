import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

/**
 * The admin dashboard's date range field, in the style of the Google Analytics and Stripe pickers:
 * presets on the left; start and end inputs and a calendar on the right (two months on desktop, one on phones);
 * Cancel / Apply below. Plain React and CSS. Dates are "yyyy-mm-dd" strings in the admin's local time.
 */

export type RangeKey = "today" | "yesterday" | "7d" | "30d" | "month" | "lastMonth" | "year" | "all" | "custom";
type PresetKey = Exclude<RangeKey, "custom">;
export type DateRange = { key: RangeKey; from: string; to: string };

export const DEFAULT_RANGE_KEY = "30d" as const;

export const PRESETS: { key: PresetKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "month", label: "This month" },
  { key: "lastMonth", label: "Last month" },
  { key: "year", label: "This year" },
  { key: "all", label: "All time" },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/* ------------------------------------------------------------------ dates */

export function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function parseDay(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number) {
  const date = parseDay(key);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

export function daysBetween(from: string, to: string) {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86400000) + 1;
}

export function isDayKey(value: string | null | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && dayKey(parseDay(value)) === value);
}

function monthStart(key: string) {
  return `${key.slice(0, 8)}01`;
}

function addMonths(first: string, months: number) {
  const date = parseDay(first);
  date.setMonth(date.getMonth() + months, 1);
  return dayKey(date);
}

function todayKey() {
  return dayKey(new Date());
}

/** The earliest day the picker offers (and where "All time" starts): two years ago. */
export function minDay(today = todayKey()) {
  const date = parseDay(today);
  date.setFullYear(date.getFullYear() - 2);
  return dayKey(date);
}

/** "14 Nov 2026". Month names are fixed, so every browser shows the same thing. */
export function formatDay(key: string, withYear = true) {
  const date = parseDay(key);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}${withYear ? ` ${date.getFullYear()}` : ""}`;
}

export function presetRange(key: PresetKey, today = todayKey()): DateRange {
  switch (key) {
    case "today":
      return { key, from: today, to: today };
    case "yesterday":
      return { key, from: addDays(today, -1), to: addDays(today, -1) };
    case "7d":
      return { key, from: addDays(today, -6), to: today };
    case "30d":
      return { key, from: addDays(today, -29), to: today };
    case "month":
      return { key, from: monthStart(today), to: today };
    case "lastMonth":
      return { key, from: addMonths(monthStart(today), -1), to: addDays(monthStart(today), -1) };
    case "year":
      return { key, from: `${today.slice(0, 4)}-01-01`, to: today };
    case "all":
      return { key, from: minDay(today), to: today };
  }
}

/** The preset whose dates are exactly from–to, if any. */
function matchPreset(from: string, to: string, today = todayKey()): PresetKey | null {
  return (
    PRESETS.find((preset) => {
      const range = presetRange(preset.key, today);
      return range.from === from && range.to === to;
    })?.key ?? null
  );
}

/** Reads ?range=7d or ?from=…&to=… (default: last 30 days). */
export function rangeFromParams(params: URLSearchParams): DateRange {
  const from = params.get("from");
  const to = params.get("to");
  if (isDayKey(from) && isDayKey(to) && from <= to) return { key: matchPreset(from, to) ?? "custom", from, to };
  const key = PRESETS.find((preset) => preset.key === params.get("range"))?.key ?? DEFAULT_RANGE_KEY;
  return presetRange(key);
}

/** Writes the range into URL params (nothing for the default). */
export function writeRange(params: URLSearchParams, range: DateRange) {
  params.delete("range");
  params.delete("from");
  params.delete("to");
  if (range.key === "custom") {
    params.set("from", range.from);
    params.set("to", range.to);
  } else if (range.key !== DEFAULT_RANGE_KEY) {
    params.set("range", range.key);
  }
}

/** "Last 30 days", or the short range: "14 Nov – 5 Dec 2026", "20 Dec 2025 – 10 Jan 2026", "5 Dec 2026". */
export function rangeLabel(range: DateRange) {
  if (range.key !== "custom") return PRESETS.find((preset) => preset.key === range.key)!.label;
  if (range.from === range.to) return formatDay(range.from);
  const sameYear = range.from.slice(0, 4) === range.to.slice(0, 4);
  return `${formatDay(range.from, !sameYear)} – ${formatDay(range.to)}`;
}

/** Reads a typed date: "14 Nov 2026", "14 November 2026", "Nov 14, 2026", "14/11/2026" or "2026-11-14". */
export function parseTyped(text: string): string | null {
  const value = text.trim().replace(/\s+/g, " ");
  const build = (y: number, m: number, d: number) => {
    const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return isDayKey(key) ? key : null;
  };
  const month = (name: string) => {
    const lower = name.toLowerCase().replace(/\.$/, "");
    if (lower.length < 3) return 0;
    return MONTHS.findIndex((m) => m.toLowerCase().startsWith(lower)) + 1;
  };
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (match) return build(+match[1], +match[2], +match[3]);
  match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value);
  if (match) return build(+match[3], +match[2], +match[1]);
  match = /^(\d{1,2}) ([a-z]+\.?),? (\d{4})$/i.exec(value);
  if (match && month(match[2])) return build(+match[3], month(match[2]), +match[1]);
  match = /^([a-z]+\.?) (\d{1,2}),? (\d{4})$/i.exec(value);
  if (match && month(match[1])) return build(+match[3], month(match[1]), +match[2]);
  return null;
}

/* ------------------------------------------------------------------ picker */

function useWide() {
  const query = "(min-width: 761px)";
  const [wide, setWide] = useState(() => typeof window === "undefined" || window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const on = () => setWide(list.matches);
    list.addEventListener("change", on);
    return () => list.removeEventListener("change", on);
  }, []);
  return wide;
}

type Field = "start" | "end";

export function DateRangePicker({ value, onChange, label = "Date range" }: { value: DateRange; onChange: (range: DateRange) => void; label?: string }) {
  const today = todayKey();
  const min = minDay(today);
  const wide = useWide();
  const count = wide ? 2 : 1;
  const [open, setOpen] = useState(false);

  // The range being picked. `to` is null while the end date is still to be chosen.
  const [from, setFrom] = useState<string | null>(value.from);
  const [to, setTo] = useState<string | null>(value.to);
  const [key, setKey] = useState<RangeKey>(value.key);
  const [hover, setHover] = useState<string | null>(null);

  // The two calendars move on their own: changing the left month never moves the right one (and the other way
  // round), unless they would show the same month or cross. On phones only the right one is shown.
  const low = monthStart(min);
  const high = monthStart(today);
  const clampMonth = (first: string, lo: string, hi: string) => (first < lo ? lo : first > hi ? hi : first);
  /** Where the calendars open for a range: the start's month on the left, the end's month on the right. */
  function placeMonths(start: string, end: string, two = count === 2) {
    const r = clampMonth(monthStart(end), two ? addMonths(low, 1) : low, high);
    let l = clampMonth(monthStart(start), low, high);
    if (l >= r) l = addMonths(r, -1);
    return { l: l < low ? low : l, r };
  }
  const [left, setLeft] = useState(() => placeMonths(value.from, value.to).l);
  const [right, setRight] = useState(() => placeMonths(value.from, value.to).r);
  function showLeft(first: string) {
    const l = clampMonth(first, low, addMonths(high, -1));
    setLeft(l);
    setRight((r) => (r <= l ? addMonths(l, 1) : r));
  }
  function showRight(first: string) {
    const r = clampMonth(first, count === 2 ? addMonths(low, 1) : low, high);
    setRight(r);
    if (count === 2) setLeft((l) => (l >= r ? addMonths(r, -1) : l));
  }
  function showRange(start: string, end: string) {
    const { l, r } = placeMonths(start, end);
    setLeft(l);
    setRight(r);
  }

  const [focusDay, setFocusDay] = useState(value.to);
  const keyboardMove = useRef(false);

  const [startText, setStartText] = useState("");
  const [endText, setEndText] = useState("");
  const [startError, setStartError] = useState<string | null>(null);
  const [endError, setEndError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Field | null>(null);
  const editingRef = useRef<Field | null>(null);
  editingRef.current = editing;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();
  const titleId = useId();
  const startId = useId();
  const endId = useId();

  // The boxes follow the picked dates, except the one being typed in.
  useEffect(() => {
    if (editingRef.current !== "start") setStartText(from ? formatDay(from) : "");
    if (editingRef.current !== "end") setEndText(to ? formatDay(to) : "");
  }, [from, to]);

  const picking: Field = from && !to ? "end" : "start";
  const active: Field = editing ?? picking;

  function openPicker() {
    setFrom(value.from);
    setTo(value.to);
    setKey(value.key);
    setHover(null);
    setStartError(null);
    setEndError(null);
    setStartText(formatDay(value.from));
    setEndText(formatDay(value.to));
    showRange(value.from, value.to);
    setFocusDay(value.to);
    setOpen(true);
  }

  function close(focusTrigger = true) {
    setOpen(false);
    setEditing(null);
    if (focusTrigger) triggerRef.current?.focus();
  }

  function apply() {
    if (!from || !to) return;
    onChange({ key: matchPreset(from, to, today) ?? "custom", from, to });
    close();
  }

  // Keyboard users start on the selected preset (or the start date box).
  useEffect(() => {
    if (!open) return;
    const pop = popRef.current;
    (pop?.querySelector<HTMLElement>(".drp-preset[aria-pressed='true']") ?? document.getElementById(startId))?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // A click anywhere outside the field and the popover cancels.
  useEffect(() => {
    if (!open) return;
    function onDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // After an arrow-key move, focus the new day once it is on screen.
  useEffect(() => {
    if (!open || !keyboardMove.current) return;
    const button = popRef.current?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`);
    if (button) {
      keyboardMove.current = false;
      button.focus();
    }
  }, [focusDay, left, right, open]);

  const enabled = (day: string) => day >= min && day <= today;
  const visible = (day: string) => monthStart(day) === right || (count === 2 && monthStart(day) === left);
  /** Turns one calendar (left or right) to the month of `day`, if it is not already showing. */
  function reveal(day: string, side: "left" | "right") {
    if (visible(day)) return;
    if (side === "left" && count === 2) showLeft(monthStart(day));
    else showRight(monthStart(day));
  }

  function pick(day: string) {
    if (!enabled(day)) return;
    setFocusDay(day);
    setKey("custom");
    setHover(null);
    setStartError(null);
    setEndError(null);
    // The boxes change in the same render as the calendar and the footer.
    let nextFrom = day;
    let nextTo: string | null = null;
    if (from && !to) [nextFrom, nextTo] = day < from ? [day, from] : [from, day];
    setFrom(nextFrom);
    setTo(nextTo);
    setStartText(formatDay(nextFrom));
    setEndText(nextTo ? formatDay(nextTo) : "");
  }

  function chooseToday() {
    const range = presetRange("today", today);
    setFrom(range.from);
    setTo(range.to);
    setKey("today");
    setHover(null);
    setStartError(null);
    setEndError(null);
    setStartText(formatDay(range.from));
    setEndText(formatDay(range.to));
    showRange(range.from, range.to);
    setFocusDay(range.to);
  }

  function chooseCustom() {
    setKey("custom");
    document.getElementById(startId)?.focus();
  }

  function checkTyped(field: Field, text: string): { day: string | null; error: string | null } {
    if (!text.trim()) return { day: null, error: null };
    const day = parseTyped(text);
    if (!day) return { day: null, error: "Enter a date like 14 Nov 2026" };
    if (day > today) return { day: null, error: "That date is in the future" };
    if (day < min) return { day: null, error: `Choose a date from ${formatDay(min)}` };
    if (field === "end" && !from) return { day: null, error: "Choose the start date first" };
    if (field === "end" && from && day < from) return { day: null, error: "The end date is before the start date" };
    return { day, error: null };
  }

  function onType(field: Field, text: string) {
    (field === "start" ? setStartText : setEndText)(text);
    const { day, error } = checkTyped(field, text);
    (field === "start" ? setStartError : setEndError)(error);
    if (!day) return;
    setKey("custom");
    setHover(null);
    setFocusDay(day);
    if (field === "start") {
      setFrom(day);
      if (to && day > to) setTo(null);
      reveal(day, count === 2 ? "left" : "right");
    } else {
      setTo(day);
      reveal(day, "right");
    }
  }

  function onFieldBlur(field: Field) {
    setEditing(null);
    const error = field === "start" ? startError : endError;
    const text = field === "start" ? startText : endText;
    const day = field === "start" ? from : to;
    // A valid date is rewritten neatly ("14 november 2026" → "14 Nov 2026"); an empty box gets the picked date back.
    if (!error || !text.trim()) {
      (field === "start" ? setStartText : setEndText)(day ? formatDay(day) : "");
      (field === "start" ? setStartError : setEndError)(null);
    }
  }

  function onDayKey(event: ReactKeyboardEvent, day: string) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const weekday = (parseDay(day).getDay() + 6) % 7;
    let next: string | null = null;
    if (event.key in steps) next = addDays(day, steps[event.key]);
    else if (event.key === "Home") next = addDays(day, -weekday);
    else if (event.key === "End") next = addDays(day, 6 - weekday);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const date = parseDay(day);
      date.setMonth(date.getMonth() + (event.key === "PageUp" ? -1 : 1));
      next = dayKey(date);
    }
    if (!next) return;
    event.preventDefault();
    next = next > today ? today : next < min ? min : next;
    keyboardMove.current = true;
    setFocusDay(next);
    if (from && !to) setHover(next);
    // The calendar the focus was in follows it.
    if (!visible(next)) reveal(next, count === 2 && monthStart(day) === left ? "left" : "right");
  }

  function onPopKey(event: ReactKeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== "Tab" || !popRef.current) return;
    // Tab stays inside the popover while it is open.
    const items = [...popRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), input, select")].filter(
      (el) => el.tabIndex >= 0 && el.offsetParent !== null,
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // What the calendar shows: the picked range or, while choosing the end, the range up to the hovered day.
  const anchor = from && !to ? from : null;
  const preview = Boolean(anchor && hover && hover !== anchor);
  let lo: string | null = null;
  let hi: string | null = null;
  if (from && to) [lo, hi] = [from, to];
  else if (from) [lo, hi] = hover && hover < from ? [hover, from] : [from, hover ?? from];

  // The one day in the calendars that Tab reaches.
  const tabDay = [focusDay, from, to].find((day): day is string => Boolean(day && visible(day) && enabled(day))) ?? (right <= today && right >= min ? right : min);

  const days = from && to ? daysBetween(from, to) : 0;

  return (
    <div className="drp" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="drp-trigger adm-input"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={`${label}: ${rangeLabel(value)}`}
        onClick={() => (open ? close() : openPicker())}
      >
        <svg className="drp-cal" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
        <span className="drp-value">{rangeLabel(value)}</span>
        <svg className="drp-caret" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 4.5 6 7.5 9 4.5" />
        </svg>
      </button>

      {open ? (
        <>
          <div className="drp-backdrop" aria-hidden="true" onClick={() => close(false)} />
          <div ref={popRef} id={dialogId} className="drp-pop" role="dialog" aria-modal="false" aria-labelledby={titleId} onKeyDown={onPopKey}>
            <h2 id={titleId} className="drp-heading">
              Date range
            </h2>
            <div className="drp-main">
              <div className="drp-side">
                <div className="drp-presets" role="group" aria-label="Range type">
                  <button type="button" className="drp-preset" aria-pressed={key === "today"} onClick={chooseToday}>
                    Today
                  </button>
                  <button type="button" className="drp-preset" aria-pressed={key !== "today"} onClick={chooseCustom}>
                    Custom
                  </button>
                </div>

                <div className="drp-inputs">
                  {(["start", "end"] as const).map((field) => {
                    const id = field === "start" ? startId : endId;
                    const error = field === "start" ? startError : endError;
                    return (
                      <div key={field} className={`drp-input${active === field ? " is-active" : ""}${error ? " is-invalid" : ""}`}>
                        <label htmlFor={id}>{field === "start" ? "Start date" : "End date"}</label>
                        <input
                          id={id}
                          type="text"
                          autoComplete="off"
                          spellCheck={false}
                          placeholder={field === "start" ? "Select start date" : "Select end date"}
                          value={field === "start" ? startText : endText}
                          aria-invalid={error ? true : undefined}
                          aria-describedby={error ? `${id}-error` : undefined}
                          onFocus={(event) => {
                            setEditing(field);
                            event.target.select();
                          }}
                          onBlur={() => onFieldBlur(field)}
                          onChange={(event) => onType(field, event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              if (from && to && !startError && !endError) apply();
                            }
                          }}
                        />
                        {error ? (
                          <p id={`${id}-error`} className="drp-error" role="alert">
                            {error}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                <div className="drp-months" onMouseLeave={() => setHover(null)}>
                  {(count === 2 ? (["left", "right"] as const) : (["right"] as const)).map((side) => (
                    <Month
                      key={side}
                      first={side === "left" ? left : right}
                      lowest={side === "right" && count === 2 ? addMonths(low, 1) : low}
                      highest={side === "left" ? addMonths(high, -1) : high}
                      onMonth={side === "left" ? showLeft : showRight}
                      today={today}
                      min={min}
                      lo={lo}
                      hi={hi}
                      anchor={anchor}
                      preview={preview}
                      tabDay={tabDay}
                      onPick={pick}
                      onHover={(day) => (anchor && enabled(day) ? setHover(day) : undefined)}
                      onKey={onDayKey}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="drp-foot">
              <p className="drp-summary" aria-live="polite">
                {from && to ? (
                  <>
                    <strong>
                      {formatDay(from)} – {formatDay(to)}
                    </strong>
                    <span className="drp-days">
                      {" "}
                      · {days} {days === 1 ? "day" : "days"}
                    </span>
                  </>
                ) : from ? (
                  <>
                    <strong>{formatDay(from)} – </strong>
                    <span className="drp-days">select an end date</span>
                  </>
                ) : (
                  <span className="drp-days">Select a start date</span>
                )}
              </p>
              <div className="drp-actions">
                <button type="button" className="adm-btn" onClick={() => close()}>
                  Cancel
                </button>
                <button type="button" className="adm-btn adm-btn-primary" onClick={apply} disabled={!from || !to}>
                  Apply
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

const ARROWS = { prev: "M10 3.5 5.5 8l4.5 4.5", next: "M6 3.5 10.5 8 6 12.5" };

function Arrow({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="drp-arrow" aria-label={dir === "prev" ? "Previous month" : "Next month"} disabled={disabled} onClick={onClick}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ARROWS[dir]} />
      </svg>
    </button>
  );
}

function Month({
  first,
  lowest,
  highest,
  onMonth,
  today,
  min,
  lo,
  hi,
  anchor,
  preview,
  tabDay,
  onPick,
  onHover,
  onKey,
}: {
  first: string;
  /** The first and last month this calendar may show. */
  lowest: string;
  highest: string;
  onMonth: (first: string) => void;
  today: string;
  min: string;
  lo: string | null;
  hi: string | null;
  /** The start date while the end is being chosen. */
  anchor: string | null;
  preview: boolean;
  tabDay: string;
  onPick: (day: string) => void;
  onHover: (day: string) => void;
  onKey: (event: ReactKeyboardEvent, day: string) => void;
}) {
  const date = parseDay(first);
  const year = date.getFullYear();
  const month = date.getMonth();
  const title = `${MONTHS[month]} ${year}`;
  const lead = (date.getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [...Array.from({ length: lead }, () => null), ...Array.from({ length }, (_, i) => addDays(first, i))];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const years: number[] = [];
  for (let y = Number(lowest.slice(0, 4)); y <= Number(highest.slice(0, 4)); y++) years.push(y);
  const monthKey = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, "0")}-01`;
  const clamp = (key: string) => (key < lowest ? lowest : key > highest ? highest : key);
  const span = lo != null && hi != null && lo !== hi;

  return (
    <div className="drp-month">
      <div className="drp-mhead">
        <Arrow dir="prev" disabled={first <= lowest} onClick={() => onMonth(addMonths(first, -1))} />
        <div className="drp-mselects">
          <select className="drp-select" aria-label={`Month (showing ${title})`} value={month} onChange={(event) => onMonth(clamp(monthKey(year, Number(event.target.value))))}>
            {MONTHS.map((name, index) => (
              <option key={name} value={index} disabled={monthKey(year, index) < lowest || monthKey(year, index) > highest}>
                {name.slice(0, 3)}
              </option>
            ))}
          </select>
          <select className="drp-select" aria-label={`Year (showing ${title})`} value={year} onChange={(event) => onMonth(clamp(monthKey(Number(event.target.value), month)))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <Arrow dir="next" disabled={first >= highest} onClick={() => onMonth(addMonths(first, 1))} />
      </div>
      <table className="drp-grid" role="grid" aria-label={title}>
        <thead>
          <tr>
            {WEEKDAYS.map((day, index) => (
              <th key={day} scope="col" abbr={WEEKDAY_NAMES[index]}>
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, row) => (
            <tr key={row}>
              {week.map((day, col) => {
                if (!day) return <td key={col} className="drp-cell" />;
                const disabled = day > today || day < min;
                const isLo = day === lo;
                const isHi = day === hi;
                const inside = span && day > lo! && day < hi!;
                const band = inside || (span && (isLo || isHi));
                const n = Number(day.slice(8));
                const cell = ["drp-cell"];
                if (band) {
                  cell.push("has-band");
                  if (preview) cell.push("is-preview");
                  if (span && isLo) cell.push("band-start");
                  if (span && isHi) cell.push("band-end");
                  if (col === 0 || n === 1) cell.push("round-l");
                  if (col === 6 || n === length) cell.push("round-r");
                }
                const button = ["drp-day"];
                // The picked days are filled; while previewing, the hovered end is only outlined.
                if (isLo || isHi) button.push(!anchor || day === anchor ? "is-edge" : "is-hover-edge");
                if (day === today) button.push("is-today");
                const chosen = (isLo || isHi) && (!anchor || day === anchor);
                const name = `${WEEKDAY_NAMES[(parseDay(day).getDay() + 6) % 7]} ${formatDay(day)}`;
                return (
                  <td key={col} className={cell.join(" ")}>
                    <button
                      type="button"
                      className={button.join(" ")}
                      data-day={day}
                      disabled={disabled}
                      tabIndex={day === tabDay ? 0 : -1}
                      aria-pressed={chosen}
                      aria-label={`${name}${chosen && day === lo ? ", start date" : ""}${chosen && day === hi && lo !== hi ? ", end date" : ""}${inside && !preview ? ", in range" : ""}${day === today ? ", today" : ""}`}
                      onClick={() => onPick(day)}
                      onMouseEnter={() => onHover(day)}
                      onKeyDown={(event) => onKey(event, day)}
                    >
                      {n}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
