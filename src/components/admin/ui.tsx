import { useState, type ReactNode } from "react";
import { band, formatNumber, formatPct, formatTime, pct, type Filters, type Outcome } from "../../lib/admin";
import { Link } from "../../router";
import { formatDay, parseDay, type DateRange } from "../DateRangePicker";

/* Shared pieces of the admin dashboard: icons, cards, tiles, score pills, sorting, links and small formatters. */

/* ------------------------------------------------------------------ links */

/** Query keys every admin page keeps, so the date range follows the admin from page to page. */
const KEEP = ["range", "from", "to"];

/** "/admin/subjects/web" plus the current date range (and any `extra` params). */
export function adminHref(path = "", extra: Record<string, string> = {}) {
  const current = new URLSearchParams(window.location.search);
  const next = new URLSearchParams();
  KEEP.forEach((key) => {
    const value = current.get(key);
    if (value) next.set(key, value);
  });
  Object.entries(extra).forEach(([key, value]) => next.set(key, value));
  const query = next.toString();
  return `/admin${path}${query ? `?${query}` : ""}`;
}

export const adminPaths = {
  overview: () => adminHref(""),
  subjects: () => adminHref("/subjects"),
  subject: (subjectId: string) => adminHref(`/subjects/${encodeURIComponent(subjectId)}`),
  topic: (subjectId: string, topicId: string) => adminHref(`/subjects/${encodeURIComponent(subjectId)}/${encodeURIComponent(topicId)}`),
  students: (show?: string) => adminHref("/students", show ? { show } : {}),
  student: (studentId: string) => adminHref(`/students/${encodeURIComponent(studentId)}`),
};

export { Link };

/** A breadcrumb trail above a page title. */
export function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="adm-crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => (
          <li key={index}>
            {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The heading block at the top of every page. */
export function PageHead({ crumbs, title, sub, aside, icon }: { crumbs?: { label: string; to?: string }[]; title: ReactNode; sub?: ReactNode; aside?: ReactNode; icon?: ReactNode }) {
  return (
    <header className="adm-pagehead">
      {crumbs?.length ? <Crumbs items={crumbs} /> : null}
      <div className="adm-pagehead-row">
        {icon}
        <div className="adm-pagehead-text">
          <h1 className="adm-h1">{title}</h1>
          {sub ? <p className="adm-pagehead-sub">{sub}</p> : null}
        </div>
        {aside ? <div className="adm-pagehead-aside">{aside}</div> : null}
      </div>
    </header>
  );
}

/** A horizontal bar for "how much of the time went here", with the value written beside it. */
export function ShareBar({ value, max, label, tone = "accent" }: { value: number; max: number; label: string; tone?: string }) {
  const width = max > 0 && value > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <span className="adm-sharebar">
      <span className="adm-sharebar-track" aria-hidden="true">
        <span className={`is-${tone}`} style={{ width: `${width}%` }} />
      </span>
      <span className="adm-sharebar-label">{label}</span>
    </span>
  );
}

/** Minutes in a heat cell: deeper colour for more time. */
export function HeatCell({ seconds, max }: { seconds: number; max: number }) {
  if (!seconds) return <td className="adm-heatcell is-0"><span className="adm-muted">—</span></td>;
  const level = Math.min(4, Math.max(1, Math.ceil((seconds / Math.max(1, max)) * 4)));
  return (
    <td className={`adm-heatcell is-${level}`}>
      <span>{formatTime(seconds)}</span>
    </td>
  );
}

/** The Students tab's quick filter: an outcome, or students who have gone quiet. Kept in the URL as ?show=. */
export const INACTIVE = "Inactive 7+ days" as const;
export type StudentShow = Outcome | typeof INACTIVE | "All";
export const SHOW_SLUGS: Record<Exclude<StudentShow, "All">, string> = {
  "Needs support": "needs-support",
  "In progress": "in-progress",
  "On track": "on-track",
  Strong: "strong",
  "Not started": "not-started",
  [INACTIVE]: "inactive",
};

export function showFromSlug(slug: string | null): StudentShow {
  const match = Object.entries(SHOW_SLUGS).find(([, value]) => value === slug);
  return (match?.[0] as StudentShow | undefined) ?? "All";
}

export const DAY_MS = 86400000;
export const INACTIVE_DAYS = 7;

/** Active earlier in the date range, but not in the last 7 days. */
export function isInactive(lastSeen: string | null, now: number) {
  return lastSeen != null && now - Date.parse(lastSeen) >= INACTIVE_DAYS * DAY_MS;
}

export type IconName =
  | "users"
  | "activity"
  | "clock"
  | "target"
  | "help"
  | "filter"
  | "refresh"
  | "download"
  | "close"
  | "external"
  | "search"
  | "home"
  | "book"
  | "layers"
  | "chart"
  | "pie"
  | "alert"
  | "alertCircle"
  | "chat"
  | "moon"
  | "sun"
  | "chevronDown"
  | "chevronRight"
  | "arrowLeft"
  | "menu"
  | "user"
  | "file"
  | "building"
  | "shield"
  | "plus"
  | "edit"
  | "trash"
  | "key";

export const ICONS: Record<IconName, ReactNode> = {
  building: (
    <>
      <path d="M3 21h18M5 21V10l7-5 7 5v11" />
      <path d="M9 21v-6h6v6M9 12h.01M15 12h.01" />
    </>
  ),
  shield: <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 9-9M16 7l3 3" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16 14.2c2.3.2 3.9 1.7 4.5 4.3" />
    </>
  ),
  activity: <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4" />
      <path d="M12 16.8v.2" />
    </>
  ),
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4h-4" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
      <path d="M5 19.5h14" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  external: (
    <>
      <path d="M14 4.5h5.5V10M19.5 4.5 11 13" />
      <path d="M17 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1H10" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6 9v10.5h4.5V14h3v5.5H18V9" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5" />
      <path d="M12 6.5C14 5 17 4.5 20.5 5v13c-3.5-.5-6.5 0-8.5 1.5z" />
    </>
  ),
  layers: (
    <>
      <path d="m12 4 8.5 4.5L12 13 3.5 8.5z" />
      <path d="m3.5 12.5 8.5 4.5 8.5-4.5" />
      <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
    </>
  ),
  chart: <path d="M6 19v-6M12 19V6M18 19v-9" />,
  pie: (
    <>
      <path d="M12 3.5v8.5h8.5" />
      <path d="M20.5 12A8.5 8.5 0 1 1 12 3.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 21 19.5H3z" />
      <path d="M12 10v4.5M12 17.2v.1" />
    </>
  ),
  alertCircle: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5.5M12 16.2v.1" />
    </>
  ),
  chat: (
    <>
      <path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5H4.5z" />
      <path d="M8.5 9.5h7M8.5 12.5h4" />
    </>
  ),
  moon: <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  chevronDown: <path d="m7 10 5 5 5-5" />,
  chevronRight: <path d="m10 7 5 5-5 5" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h7l4.5 4.5v12.5H7z" />
      <path d="M14 3.5V8h4.5M9.5 12.5h6M9.5 16h6" />
    </>
  ),
};

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="adm-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}

export function TabCount({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span className="adm-tab-count">
      {value}
      <span className="sr-only"> open</span>
    </span>
  );
}

export function Notice({ tone, children }: { tone: "bad" | "info"; children: ReactNode }) {
  return (
    <div className={`adm-notice is-${tone}`} role={tone === "bad" ? "alert" : "status"}>
      {children}
    </div>
  );
}

export function Card({ title, icon, subtitle, actions, children, className }: { title: string; icon?: IconName; subtitle?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`adm-card${className ? ` ${className}` : ""}`} aria-label={title}>
      <div className="adm-card-head">
        <div>
          <h2 className="adm-card-title">
            {icon ? (
              <span className="adm-card-icon" aria-hidden="true">
                <Icon name={icon} />
              </span>
            ) : null}
            {title}
          </h2>
          {subtitle ? <p className="adm-card-sub">{subtitle}</p> : null}
        </div>
        {actions ? <div className="adm-card-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="adm-empty">{children}</p>;
}

export function ScoreBadge({ value }: { value: number | null }) {
  const b = band(value);
  if (!b) return <span className="adm-muted">–</span>;
  return <span className={`adm-badge is-${b}`}>{formatPct(value)}</span>;
}

export const OUTCOME_CLASS: Record<Outcome, string> = {
  "Not started": "is-none",
  "In progress": "is-progress",
  "Needs support": "is-low",
  "On track": "is-mid",
  Strong: "is-high",
};

export function OutcomePill({ value }: { value: Outcome }) {
  return <span className={`adm-pill ${OUTCOME_CLASS[value]}`}>{value}</span>;
}

/** A thin bar inside a table cell or list row. `tone` follows the score bands. */
export function Meter({ value, max = 100, tone, label }: { value: number | null; max?: number; tone?: string | null; label?: string }) {
  const width = value == null || max <= 0 ? 0 : Math.max(2, Math.min(100, (value / max) * 100));
  return (
    <span className="adm-meter" aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}>
      <span className={tone ? `is-${tone}` : undefined} style={{ width: `${width}%` }} />
    </span>
  );
}

export type SortState<K extends string> = { key: K; dir: 1 | -1 };

export function SortHeader<K extends string>({ label, sortKey, sort, onSort, num, className }: { label: string; sortKey: K; sort: SortState<K>; onSort: (key: K) => void; num?: boolean; className?: string }) {
  const active = sort.key === sortKey;
  return (
    <th scope="col" className={[num ? "num" : "", className ?? ""].join(" ").trim() || undefined} aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" className="adm-sort" onClick={() => onSort(sortKey)}>
        {label}
        <span className={active ? "adm-sort-arrow is-on" : "adm-sort-arrow"} aria-hidden="true">
          {active ? (sort.dir === 1 ? "▲" : "▼") : "▲▼"}
        </span>
      </button>
    </th>
  );
}

export function useSort<K extends string>(initial: SortState<K>, textKeys: K[]) {
  const [sort, setSort] = useState<SortState<K>>(initial);
  const onSort = (key: K) => setSort((current) => (current.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: textKeys.includes(key) ? 1 : -1 }));
  return [sort, onSort] as const;
}

export function compareValues(x: unknown, y: unknown) {
  if (x == null && y == null) return 0;
  if (x == null) return 1;
  if (y == null) return -1;
  if (typeof x === "number" && typeof y === "number") return x - y;
  return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" });
}

/** Sorts with empty values always last, whichever the direction. */
export function sortBy<T>(rows: T[], value: (row: T) => unknown, dir: 1 | -1) {
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (x == null || y == null) return compareValues(x, y);
    return compareValues(x, y) * dir;
  });
}

export function fileStamp(filters: Filters) {
  return `${filters.from}_to_${filters.to}`;
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}

/** "14 Nov – 5 Dec 2026" (always the dates, even for a preset). */
export function rangeDates(range: DateRange) {
  if (range.from === range.to) return formatDay(range.from);
  const sameYear = range.from.slice(0, 4) === range.to.slice(0, 4);
  return `${formatDay(range.from, !sameYear)} – ${formatDay(range.to)}`;
}

/** Study time for sentences and big numbers: "6 min" / "6 minutes", then "2 h 10 m". */
export function studyTime(seconds: number, long = false) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return long ? `${minutes} ${minutes === 1 ? "minute" : "minutes"}` : `${minutes} min`;
  return formatTime(seconds);
}

export function Kpi({ icon, tone, value, label, note, onClick, to }: { icon: IconName; tone: string; value: string; label: string; note?: string; onClick?: () => void; to?: string }) {
  const body = (
    <>
      <span className="adm-kpi-icon" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <span className="adm-kpi-text">
        <span className="adm-kpi-value">{value}</span>
        <span className="adm-kpi-label">{label}</span>
        {note ? <span className="adm-kpi-note">{note}</span> : null}
      </span>
    </>
  );
  if (to)
    return (
      <Link to={to} className={`adm-kpi is-${tone} is-link`}>
        {body}
      </Link>
    );
  return onClick ? (
    <button type="button" className={`adm-kpi is-${tone} is-link`} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className={`adm-kpi is-${tone}`}>{body}</div>
  );
}

export function longDay(day: string) {
  return parseDay(day).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

export function ScorePill({ value }: { value: number | null }) {
  const b = band(value);
  if (!b) return <span className="adm-muted">–</span>;
  return <span className={`adm-score is-${b}`}>{formatPct(value)}</span>;
}

export function ScoreBar({ value }: { value: number | null }) {
  const b = band(value);
  if (!b) return <span className="adm-muted">–</span>;
  return (
    <span className="adm-scorebar">
      <Meter value={value} tone={b} />
      <span>{Math.round(value!)}%</span>
    </span>
  );
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

/** "Dec 4, 11:40 PM". */
export function stamp(iso: string) {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/** The topic's result: its score once at least half the MCQs are answered, otherwise how far the student got. */
export function TopicResult({ outcome: result, attempts, correct }: { outcome: Outcome; attempts: number; correct: number }) {
  if (result === "Not started") return <span className="adm-pill is-none">Not started</span>;
  if (result === "In progress") return <span className="adm-pill is-progress">In progress</span>;
  return <ScorePill value={pct(correct, attempts)} />;
}


export function Skeleton({ kpis = 4 }: { kpis?: number }) {
  return (
    <div className="adm-skeleton" aria-label="Loading the dashboard">
      <span className="adm-sk adm-sk-title" />
      <div className="adm-kpis">
        {Array.from({ length: kpis }, (_, index) => (
          <div key={index} className="adm-kpi">
            <span className="adm-sk adm-sk-icon" />
            <span className="adm-sk adm-sk-num" />
            <span className="adm-sk adm-sk-line" />
          </div>
        ))}
      </div>
      <div className="adm-card">
        <span className="adm-sk adm-sk-title" />
        <span className="adm-sk adm-sk-block" />
      </div>
      <span className="sr-only" role="status">
        Loading…
      </span>
    </div>
  );
}

