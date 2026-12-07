import { useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { subjectById } from "../../data/catalog";
import {
  band,
  byStudent,
  bySubject,
  byTopic,
  dailyActive,
  earliestDay,
  formatNumber,
  formatPct,
  formatTime,
  overview,
  pct,
  subjectCompletion,
  subjectTitle,
  topicStatus,
  topicTitle,
  type DayActivity,
  type Filtered,
  type TopicStatus,
} from "../../lib/admin";
import { navigate } from "../../router";
import type { SubjectId } from "../../types";
import { parseDay, type DateRange } from "../DateRangePicker";
import {
  adminPaths,
  Card,
  Empty,
  Icon,
  INACTIVE,
  INACTIVE_DAYS,
  isInactive,
  Kpi,
  Link,
  longDay,
  Meter,
  PageHead,
  plural,
  rangeDates,
  ScorePill,
  SHOW_SLUGS,
  studyTime,
  type IconName,
} from "./ui";

/** /admin: the summary of everything in the selected period. */
export function OverviewPage({ filtered, range, totals, subjectFilter, inactiveOk }: { filtered: Filtered; range: DateRange; totals: Map<string, number>; subjectFilter: string; inactiveOk: boolean }) {
  const o = overview(filtered);
  const status = topicStatus(filtered, totals, subjectFilter);
  const totalSeconds = filtered.sessions.reduce((sum, row) => sum + row.active_seconds, 0);
  // For "All time" the chart starts at the first day with any activity.
  const chartFrom = range.key === "all" ? earliestDay(filtered) ?? range.to : range.from;
  const scoreTone = band(o.score) ?? "plain";

  return (
    <div className="adm-stack">
      <PageHead title="Overview" sub="How all students are doing in the selected period." />
      <section className="adm-card adm-summary" aria-labelledby="adm-summary-title">
        <div className="adm-summary-head">
          <h2 id="adm-summary-title">Summary</h2>
          <p>{rangeDates(range)}</p>
        </div>
        <p className="adm-summary-text">
          {!o.students ? (
            <>No students have signed up for these filters yet.</>
          ) : !o.active ? (
            <>No students were active in this period.</>
          ) : (
            <>
              <strong>{formatNumber(o.active)}</strong> {o.active === 1 ? "student is" : "students are"} active in this period
              {o.score != null ? (
                <>
                  {" "}
                  with an average score of <em className={`is-${scoreTone}`}>{formatPct(o.score)}</em> and
                </>
              ) : (
                <> with</>
              )}{" "}
              <em>{studyTime(o.avgSeconds, true)}</em> of study time{o.active > 1 ? " each on average" : ""}.{o.score == null ? " No MCQs were answered yet." : ""}
            </>
          )}
        </p>
      </section>

      <div className="adm-kpis">
        <Kpi icon="users" tone="green" value={formatNumber(o.active)} label={o.active === 1 ? "Active student" : "Active students"} to={adminPaths.students()} />
        <Kpi icon="book" tone="blue" value={formatNumber(status.subjects.length)} label={status.subjects.length === 1 ? "Subject" : "Subjects"} to={adminPaths.subjects()} />
        <Kpi icon="layers" tone="violet" value={formatNumber(status.topics)} label={status.topics === 1 ? "Topic" : "Topics"} to={adminPaths.subjects()} />
        <Kpi icon="target" tone={scoreTone} value={formatPct(o.score)} label="Avg. Score" />
        <Kpi icon="clock" tone="plain" value={studyTime(totalSeconds)} label="Study time" />
      </div>

      <div className="adm-grid-2">
        <Card title="Engagement" icon="chart">
          <Engagement status={status} />
        </Card>
        <Card title="Topic Status" icon="pie">
          <TopicDonut status={status} />
        </Card>
      </div>

      <Card title="Study Time" icon="clock">
        <StudyTime days={dailyActive(filtered, chartFrom, range.to)} total={totalSeconds} />
      </Card>

      <div className="adm-grid-split">
        <Card title="Subjects" icon="book">
          <SubjectsTable filtered={filtered} totals={totals} subjectIds={status.subjects} />
        </Card>
        <Card title="Needs Attention" icon="alert" className="is-warn">
          <NeedsAttention filtered={filtered} inactiveOk={inactiveOk} />
        </Card>
      </div>
    </div>
  );
}

function Engagement({ status }: { status: TopicStatus }) {
  if (!status.total) return <Empty>No student activity in this period yet.</Empty>;
  const rows = [
    { label: "Topics started", value: status.completed + status.inProgress, tone: "is-1" },
    { label: "Topics in progress", value: status.inProgress, tone: "is-2" },
    { label: "Topics completed", value: status.completed, tone: "is-3" },
    { label: "Topics not started", value: status.notStarted, tone: "is-4" },
  ];
  return (
    <>
      <ul className="adm-engage">
        {rows.map((row) => {
          const share = pct(row.value, status.total) ?? 0;
          return (
            <li key={row.label}>
              <span className="adm-engage-label">{row.label}</span>
              <span className="adm-engage-value">
                {formatNumber(row.value)} / {formatNumber(status.total)} ({formatPct(share)})
              </span>
              <span className="adm-engage-track" aria-hidden="true">
                <span className={`adm-engage-bar ${row.tone}`} style={{ width: `${row.value ? Math.max(1.5, share) : 0}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
      {status.students > 1 ? (
        <p className="adm-foot">
          Each of the {formatNumber(status.students)} active students counts once per topic ({formatNumber(status.topics)} topics in {plural(status.subjects.length, "subject")}).
        </p>
      ) : null}
    </>
  );
}

const DONUT = [
  { key: "completed", label: "Completed", tone: "is-done" },
  { key: "inProgress", label: "In progress", tone: "is-progress" },
  { key: "notStarted", label: "Not started", tone: "is-none" },
  { key: "notAssigned", label: "Not assigned", tone: "is-unassigned" },
] as const;

function TopicDonut({ status }: { status: TopicStatus }) {
  if (!status.total) return <Empty>No student activity in this period yet.</Empty>;
  const r = 64;
  const c = 2 * Math.PI * r;
  const parts = DONUT.map((part) => ({ ...part, value: status[part.key] }));
  const shown = parts.filter((part) => part.value > 0);
  const gap = shown.length > 1 ? 3 : 0;
  let offset = 0;
  return (
    <div className="adm-donut">
      <figure className="adm-donut-fig">
        <svg viewBox="0 0 160 160" role="img" aria-label={parts.map((part) => `${part.label}: ${part.value}`).join(", ")}>
          <circle cx="80" cy="80" r={r} className="adm-donut-track" />
          {shown.map((part) => {
            const length = (part.value / status.total) * c;
            const dash = Math.max(0.5, length - gap);
            const element = (
              <circle
                key={part.key}
                cx="80"
                cy="80"
                r={r}
                className={`adm-donut-seg ${part.tone}`}
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 80 80)"
              />
            );
            offset += length;
            return element;
          })}
        </svg>
        <figcaption className="adm-donut-centre">
          <strong>{formatNumber(status.total)}</strong>
          <span>{status.students > 1 ? "Student topics" : "Topics"}</span>
        </figcaption>
      </figure>
      <ul className="adm-donut-legend">
        {parts.map((part) => (
          <li key={part.key}>
            <span className={`adm-dot ${part.tone}`} aria-hidden="true" />
            <span className="adm-donut-name">{part.label}</span>
            <span className="adm-donut-value">
              <strong>{formatNumber(part.value)}</strong> ({formatPct(pct(part.value, status.total))})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function monthDay(day: string) {
  return parseDay(day).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** A round axis step: 1, 2, 5, 10, 15, 30 minutes, then whole hours. */
function niceStep(value: number) {
  for (const step of [1, 2, 5, 10, 15, 20, 30, 60, 120, 180, 240, 360, 480, 600, 1200]) if (step >= value) return step;
  return Math.ceil(value / 600) * 600;
}

function axisMinutes(minutes: number) {
  return minutes >= 60 && minutes % 60 === 0 ? `${minutes / 60}h` : `${minutes}m`;
}

function StudyTime({ days, total }: { days: DayActivity[]; total: number }) {
  const [active, setActive] = useState<number | null>(null);
  const n = days.length;
  const minutes = days.map((d) => d.seconds / 60);
  const peak = Math.max(0, ...minutes);
  const step = niceStep(Math.max(peak, 0.5) / 3);
  const max = step * 3;
  const ticks = [3, 2, 1, 0].map((i) => i * step);
  const every = Math.max(1, Math.ceil(n / 8));
  const labels = days.map((_, i) => i).filter((i) => i % every === 0 && (n - 1 - i >= every / 2 || i === n - 1));
  if (labels[labels.length - 1] !== n - 1) labels.push(n - 1);
  const shown = active == null ? null : days[active];

  function onKey(event: ReactKeyboardEvent) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -n, End: n };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setActive((current) => Math.max(0, Math.min(n - 1, (current ?? n - 1) + moves[event.key])));
  }

  return (
    <div className="adm-study">
      <div className="adm-study-total">
        <strong>{studyTime(total)}</strong>
        <span>Total active time</span>
      </div>
      {peak > 0 ? (
        <figure className="adm-study-chart">
          <div className="adm-study-plot">
            <div className="adm-study-y" aria-hidden="true">
              {ticks.map((tick) => (
                <span key={tick}>{axisMinutes(tick)}</span>
              ))}
            </div>
            <div
              className="adm-study-area"
              tabIndex={0}
              role="group"
              aria-label="Study time per day. Use the left and right arrow keys to read each day."
              onKeyDown={onKey}
              onFocus={() => setActive((current) => current ?? n - 1)}
              onBlur={() => setActive(null)}
              onMouseLeave={() => setActive(null)}
            >
              {ticks.map((tick) => (
                <span key={tick} className="adm-study-grid" style={{ bottom: `${(tick / max) * 100}%` }} />
              ))}
              <div className={n > 45 ? "adm-study-bars is-dense" : "adm-study-bars"}>
                {days.map((d, i) => (
                  <span key={d.day} className={i === active ? "adm-study-col is-active" : "adm-study-col"} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
                    {d.seconds ? <span className="adm-study-bar" style={{ height: `${Math.max(1, (minutes[i] / max) * 100)}%` }} /> : null}
                  </span>
                ))}
              </div>
              {shown ? (
                <div className={`adm-tip${active! < n * 0.18 ? " is-left" : active! > n * 0.82 ? " is-right" : ""}`} style={{ left: `${((active! + 0.5) / n) * 100}%` }} role="status">
                  <strong>{longDay(shown.day)}</strong>
                  <span>{formatTime(shown.seconds)} of study time</span>
                  <span>{plural(shown.students, "active student")}</span>
                </div>
              ) : null}
            </div>
            <div className="adm-study-x" aria-hidden="true">
              {labels.map((i, index) => (
                <span
                  key={i}
                  // On phones only the first, middle and last dates stay, so the labels never overlap.
                  className={i === 0 ? "is-first" : i === n - 1 ? "is-last" : index === Math.floor((labels.length - 1) / 2) ? "is-mid" : "is-minor"}
                  style={{ left: `${((i + 0.5) / n) * 100}%` }}
                >
                  {monthDay(days[i].day)}
                </span>
              ))}
            </div>
          </div>
          {/* A table can't be shrunk to 1px, so the hidden box around it does the hiding (else it lengthens the page). */}
          <div className="sr-only">
          <table>
            <caption>Study time and active students per day</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Study time</th>
                <th scope="col">Active students</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.day}>
                  <td>{monthDay(d.day)}</td>
                  <td>{formatTime(d.seconds)}</td>
                  <td>{d.students}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </figure>
      ) : (
        <Empty>No study time in this period yet.</Empty>
      )}
    </div>
  );
}

function SubjectsTable({ filtered, totals, subjectIds }: { filtered: Filtered; totals: Map<string, number>; subjectIds: string[] }) {
  if (!subjectIds.length) return <Empty>No student activity in this period yet.</Empty>;
  const rows = new Map(bySubject(filtered).map((row) => [row.subjectId, row]));
  const completion = subjectCompletion(filtered, totals);
  return (
    <div className="adm-table-wrap">
      <table className="adm-table adm-subjects-table">
        <caption className="sr-only">Topics, completion and average score per subject. Select a subject to see its topics.</caption>
        <thead>
          <tr>
            <th scope="col">Subject</th>
            <th scope="col" className="num">
              Topics
            </th>
            <th scope="col">Completion</th>
            <th scope="col" className="num">
              Avg. Score
            </th>
          </tr>
        </thead>
        <tbody>
          {subjectIds.map((subjectId) => {
            const done = completion.get(subjectId) ?? 0;
            return (
              <tr key={subjectId} className="adm-click-row" onClick={() => navigate(adminPaths.subject(subjectId))}>
                <th scope="row">
                  <Link to={adminPaths.subject(subjectId)} className="adm-name" onClick={(event) => event.stopPropagation()}>
                    {subjectTitle(subjectId)}
                  </Link>
                </th>
                <td className="num">{subjectById[subjectId as SubjectId]?.topics.length ?? 0}</td>
                <td>
                  <span className="adm-progress">
                    <Meter value={done} tone="accent" />
                    <span>{formatPct(done)}</span>
                  </span>
                </td>
                <td className="num">
                  <ScorePill value={rows.get(subjectId)?.score ?? null} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

type AttentionItem = { key: string; icon: IconName; tone: string; title: string; meta: string; badge?: ReactNode; label: string; to: string };

function NeedsAttention({ filtered, inactiveOk }: { filtered: Filtered; inactiveOk: boolean }) {
  const now = Date.now();
  const topics = byTopic(filtered);

  const quiet = inactiveOk ? byStudent(filtered).filter((row) => isInactive(row.lastSeen, now)).length : 0;
  const lowScore: AttentionItem[] = topics
    .filter((row) => row.lowScore && row.attempts >= 3)
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .map((row) => ({
      key: `low-${row.subjectId}/${row.topicId}`,
      icon: "alertCircle",
      tone: "low",
      title: topicTitle(row.topicId),
      meta: `Low score in ${subjectTitle(row.subjectId)}.`,
      badge: <ScorePill value={row.score} />,
      label: "Open the topic",
      to: adminPaths.topic(row.subjectId, row.topicId),
    }));
  const lowTime: AttentionItem[] = topics
    .filter((row) => row.lowTime && row.students >= 3)
    .sort((a, b) => a.avgSeconds - b.avgSeconds)
    .map((row) => ({
      key: `time-${row.subjectId}/${row.topicId}`,
      icon: "clock",
      tone: "mid",
      title: topicTitle(row.topicId),
      meta: `Only ${formatTime(row.avgSeconds)} per student in ${subjectTitle(row.subjectId)}.`,
      label: "Open the topic",
      to: adminPaths.topic(row.subjectId, row.topicId),
    }));

  // Up to five: quiet students first, then the worst scores and the shortest study times in turn.
  const items: AttentionItem[] = [];
  if (quiet) {
    items.push({
      key: "inactive",
      icon: "clock",
      tone: "progress",
      title: `${plural(quiet, "student")} inactive for ${INACTIVE_DAYS}+ days`,
      meta: `Active earlier in this period, but not in the last ${INACTIVE_DAYS} days.`,
      label: "Open Students",
      to: adminPaths.students(SHOW_SLUGS[INACTIVE]),
    });
  }
  for (let i = 0; items.length < 5 && (i < lowScore.length || i < lowTime.length); i++) {
    if (lowScore[i]) items.push(lowScore[i]);
    if (lowTime[i] && items.length < 5) items.push(lowTime[i]);
  }

  if (!items.length) return <Empty>Nothing needs attention right now.</Empty>;
  return (
    <ul className="adm-attn">
      {items.map((item) => (
        <li key={item.key}>
          <Link to={item.to} className="adm-attn-item">
            <span className={`adm-attn-icon is-${item.tone}`} aria-hidden="true">
              <Icon name={item.icon} />
            </span>
            <span className="adm-attn-body">
              <span className="adm-attn-title">
                {item.title} {item.badge}
              </span>
              <span className="adm-attn-meta">{item.meta}</span>
            </span>
            <span className="adm-attn-go" aria-hidden="true">
              <Icon name="chevronRight" />
            </span>
            <span className="sr-only">{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

