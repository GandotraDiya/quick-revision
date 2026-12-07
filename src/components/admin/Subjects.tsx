import { useMemo, useState } from "react";
import { subjectById, subjects as catalog } from "../../data/catalog";
import {
  band,
  EMPTY_STAT,
  formatNumber,
  formatPct,
  formatTime,
  isDone,
  pct,
  secondsByStudentPart,
  statsByPart,
  statsByStudent,
  statsBySubject,
  statsByTopic,
  subjectCompletion,
  topicCompletion,
  topicOutcomes,
  topicParts,
  topicTitle,
  type Filtered,
  type Outcome,
  type Stat,
} from "../../lib/admin";
import { navigate } from "../../router";
import type { SubjectId } from "../../types";
import {
  adminPaths,
  Card,
  Empty,
  HeatCell,
  Icon,
  Kpi,
  Link,
  Meter,
  OUTCOME_CLASS,
  OutcomePill,
  PageHead,
  plural,
  ScorePill,
  ShareBar,
  SortHeader,
  sortBy,
  studyTime,
  useSort,
} from "./ui";

/**
 * /admin/subjects                      every subject as a card
 * /admin/subjects/<subject>            its topics: time, completion, score; and its students
 * /admin/subjects/<subject>/<topic>    its subtopics: who opened each one and how long they spent there
 */

const STUDENT_LIMIT = 20;

function NotFound({ what }: { what: string }) {
  return (
    <div className="adm-stack">
      <PageHead crumbs={[{ label: "Subjects", to: adminPaths.subjects() }, { label: "Not found" }]} title={`${what} not found`} />
      <Empty>
        This {what.toLowerCase()} doesn't exist. <Link to={adminPaths.subjects()}>Go back to all subjects</Link>.
      </Empty>
    </div>
  );
}

/** "12 m per student" or "–". */
function perStudent(stat: Stat) {
  return stat.viewers ? `${formatTime(stat.avgSeconds)} per student` : "No study time";
}

/* ================================================================ subjects */

export function SubjectsPage({ filtered, totals, subjectFilter }: { filtered: Filtered; totals: Map<string, number>; subjectFilter: string }) {
  const stats = useMemo(() => statsBySubject(filtered), [filtered]);
  const completion = useMemo(() => subjectCompletion(filtered, totals), [filtered, totals]);
  const topicStats = useMemo(() => statsByTopic(filtered), [filtered]);
  const list = catalog.filter((subject) => !subjectFilter || subject.id === subjectFilter);
  const active = list.filter((subject) => stats.has(subject.id)).sort((a, b) => (stats.get(b.id)!.seconds - stats.get(a.id)!.seconds));
  const idle = list.filter((subject) => !stats.has(subject.id));
  const maxSeconds = Math.max(1, ...active.map((subject) => stats.get(subject.id)!.seconds));

  return (
    <div className="adm-stack">
      <PageHead title="Subjects" sub="Select a subject to see its topics, then a topic to see the time spent on each subtopic." />
      {active.length ? (
        <div className="adm-subject-grid">
          {active.map((subject) => {
            const stat = stats.get(subject.id)!;
            const done = completion.get(subject.id) ?? null;
            // The topic that took the most time.
            const top = subject.topics
              .map((topic) => ({ topic, seconds: topicStats.get(topic.id)?.seconds ?? 0 }))
              .sort((a, b) => b.seconds - a.seconds)[0];
            const started = subject.topics.filter((topic) => topicStats.has(topic.id)).length;
            return (
              <Link key={subject.id} to={adminPaths.subject(subject.id)} className="adm-subject-card">
                <span className="adm-subject-top">
                  <span className="adm-subject-icon" aria-hidden="true">
                    <Icon name="book" />
                  </span>
                  <span className="adm-subject-name">{subject.title}</span>
                  <span className="adm-subject-go" aria-hidden="true">
                    <Icon name="chevronRight" />
                  </span>
                </span>
                <span className="adm-subject-meta">
                  {started} of {plural(subject.topics.length, "topic")} started
                </span>
                <span className="adm-subject-stats">
                  <span>
                    <strong>{formatNumber(stat.students)}</strong>
                    <small>{stat.students === 1 ? "Student" : "Students"}</small>
                  </span>
                  <span>
                    <strong>{studyTime(stat.seconds)}</strong>
                    <small>Study time</small>
                  </span>
                  <span>
                    <strong>{stat.viewers ? formatTime(stat.avgSeconds) : "–"}</strong>
                    <small>Per student</small>
                  </span>
                  <span>
                    <strong className={stat.score == null ? undefined : `adm-tone-${band(stat.score)}`}>{formatPct(stat.score)}</strong>
                    <small>Avg. score</small>
                  </span>
                </span>
                <span className="adm-subject-bar">
                  <span className="adm-subject-bar-label">
                    <span>Completion</span>
                    <span>{formatPct(done)}</span>
                  </span>
                  <Meter value={done} tone="accent" />
                </span>
                <span className="adm-subject-bar">
                  <span className="adm-subject-bar-label">
                    <span>Share of all study time</span>
                    <span>{formatPct(pct(stat.seconds, [...stats.values()].reduce((sum, row) => sum + row.seconds, 0)))}</span>
                  </span>
                  <Meter value={stat.seconds} max={maxSeconds} tone="blue" />
                </span>
                {top && top.seconds ? (
                  <span className="adm-subject-foot">
                    Most time: <strong>{topicTitle(top.topic.id)}</strong> ({formatTime(top.seconds)})
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <Empty>No student activity in this period yet.</Empty>
      )}

      {idle.length ? (
        <Card title="No activity in this period" icon="book" subtitle="Nobody opened these subjects in the selected dates.">
          <ul className="adm-idle-list">
            {idle.map((subject) => (
              <li key={subject.id}>
                <Link to={adminPaths.subject(subject.id)}>
                  {subject.title}
                  <span className="adm-muted"> · {plural(subject.topics.length, "topic")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}

/* ================================================================= subject */

type TopicKey = "order" | "students" | "seconds" | "avgSeconds" | "done" | "score";

export function SubjectPage({ filtered, totals, subjectId }: { filtered: Filtered; totals: Map<string, number>; subjectId: string }) {
  const subject = subjectById[subjectId as SubjectId];
  const stat = useMemo(() => statsBySubject(filtered).get(subjectId) ?? EMPTY_STAT, [filtered, subjectId]);
  const topicStats = useMemo(() => statsByTopic(filtered, subjectId), [filtered, subjectId]);
  const students = useMemo(() => statsByStudent(filtered, (row) => row.subject_id === subjectId), [filtered, subjectId]);
  const [sort, onSort] = useSort<TopicKey>({ key: "order", dir: 1 }, ["order"]);
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    if (!subject) return [];
    return subject.topics.map((topic, index) => {
      const t = topicStats.get(topic.id) ?? EMPTY_STAT;
      const outcomes = topicOutcomes(filtered, topic.id, totals);
      const done = [...outcomes.values()].filter(isDone).length;
      return { topic, index, stat: t, done, outcomes, completion: topicCompletion(filtered, topic.id, totals) };
    });
  }, [subject, topicStats, filtered, totals]);

  if (!subject) return <NotFound what="Subject" />;

  const completion = subjectCompletion(filtered, totals).get(subjectId) ?? null;
  const started = rows.filter((row) => row.stat.students > 0).length;
  const maxSeconds = Math.max(1, ...rows.map((row) => row.stat.seconds));
  const sorted = sortBy(
    rows,
    (row) =>
      sort.key === "order"
        ? row.index
        : sort.key === "done"
          ? row.completion
          : sort.key === "students"
            ? row.stat.students
            : sort.key === "seconds"
              ? row.stat.seconds
              : sort.key === "avgSeconds"
                ? row.stat.viewers
                  ? row.stat.avgSeconds
                  : null
                : row.stat.score,
    sort.dir,
  );

  const people = sortBy(
    [...students.entries()].map(([id, s]) => ({ id, s, profile: filtered.students.find((p) => p.id === id) })).filter((row) => row.profile),
    (row) => row.s.seconds,
    -1,
  );
  const shownPeople = showAll ? people : people.slice(0, STUDENT_LIMIT);
  const maxPerson = Math.max(1, ...people.map((row) => row.s.seconds));
  const topicsStartedBy = (userId: string) => rows.filter((row) => row.outcomes.has(userId)).length;

  return (
    <div className="adm-stack">
      <PageHead crumbs={[{ label: "Subjects", to: adminPaths.subjects() }, { label: subject.title }]} title={subject.title} sub={`${plural(subject.topics.length, "topic")} · ${subject.topics.reduce((sum, topic) => sum + topic.concepts.length, 0)} subtopics`} />

      <div className="adm-kpis">
        <Kpi icon="users" tone="green" value={formatNumber(stat.students)} label={stat.students === 1 ? "Student" : "Students"} note="opened this subject" />
        <Kpi icon="clock" tone="blue" value={studyTime(stat.seconds)} label="Study time" note={perStudent(stat)} />
        <Kpi icon="layers" tone="violet" value={`${started}/${subject.topics.length}`} label="Topics started" note="by at least one student" />
        <Kpi icon="pie" tone="plain" value={formatPct(completion)} label="Completion" note="MCQs answered of those available" />
        <Kpi icon="target" tone={band(stat.score) ?? "plain"} value={formatPct(stat.score)} label="Avg. score" note={`${formatNumber(stat.attempts)} MCQs answered`} />
      </div>

      <Card title="Topics" icon="layers" subtitle="Select a topic to see each subtopic: who opened it and how long they spent there.">
        <div className="adm-table-wrap">
          <table className="adm-table adm-topic-table">
            <caption className="sr-only">Students, time, completion and score for each topic in {subject.title}</caption>
            <thead>
              <tr>
                <SortHeader label="Topic" sortKey="order" sort={sort} onSort={onSort} />
                <SortHeader label="Students" sortKey="students" sort={sort} onSort={onSort} num />
                <SortHeader label="Time spent" sortKey="seconds" sort={sort} onSort={onSort} />
                <SortHeader label="Per student" sortKey="avgSeconds" sort={sort} onSort={onSort} num />
                <SortHeader label="Completion" sortKey="done" sort={sort} onSort={onSort} />
                <SortHeader label="Score" sortKey="score" sort={sort} onSort={onSort} num />
                <th scope="col" className="adm-col-go">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ topic, index, stat: t, done, completion: c }) => (
                <tr key={topic.id} className={`adm-click-row${t.students ? "" : " is-idle"}`} onClick={() => navigate(adminPaths.topic(subjectId, topic.id))}>
                  <th scope="row">
                    <span className="adm-topic-cell">
                      <span className="adm-topic-num" aria-hidden="true">
                        {index + 1}
                      </span>
                      <span>
                        <Link to={adminPaths.topic(subjectId, topic.id)} className="adm-name" onClick={(event) => event.stopPropagation()}>
                          {topic.title}
                        </Link>
                        <span className="adm-sub">{plural(topic.concepts.length, "subtopic")}</span>
                      </span>
                    </span>
                  </th>
                  <td className="num">{t.students ? formatNumber(t.students) : <span className="adm-muted">0</span>}</td>
                  <td>{t.seconds ? <ShareBar value={t.seconds} max={maxSeconds} label={formatTime(t.seconds)} /> : <span className="adm-muted">—</span>}</td>
                  <td className="num">{t.viewers ? formatTime(t.avgSeconds) : <span className="adm-muted">—</span>}</td>
                  <td>
                    {c == null ? (
                      <span className="adm-muted">—</span>
                    ) : (
                      <span className="adm-progress" title={`${done} of ${t.students} students completed it`}>
                        <Meter value={c} tone="accent" />
                        <span>{formatPct(c)}</span>
                      </span>
                    )}
                  </td>
                  <td className="num">
                    <ScorePill value={t.score} />
                  </td>
                  <td className="adm-col-go" aria-hidden="true">
                    <Icon name="chevronRight" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title={`Students in ${subject.title}`} icon="users" subtitle={people.length ? `${plural(people.length, "student")}, most study time first` : undefined}>
        {people.length ? (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <caption className="sr-only">Students who opened {subject.title}</caption>
                <thead>
                  <tr>
                    <th scope="col">Student</th>
                    <th scope="col">Time spent</th>
                    <th scope="col" className="num">
                      Topics
                    </th>
                    <th scope="col" className="num">
                      MCQs
                    </th>
                    <th scope="col" className="num">
                      Score
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shownPeople.map(({ id, s, profile }) => (
                    <tr key={id} className="adm-click-row" onClick={() => navigate(adminPaths.student(id))}>
                      <th scope="row">
                        <Link to={adminPaths.student(id)} className="adm-name" onClick={(event) => event.stopPropagation()}>
                          {profile!.full_name}
                        </Link>
                        <span className="adm-sub">{profile!.roll_no}</span>
                      </th>
                      <td>{s.seconds ? <ShareBar value={s.seconds} max={maxPerson} label={formatTime(s.seconds)} /> : <span className="adm-muted">—</span>}</td>
                      <td className="num">
                        {topicsStartedBy(id)}/{subject.topics.length}
                      </td>
                      <td className="num">{s.attempts ? `${s.correct}/${s.attempts}` : <span className="adm-muted">—</span>}</td>
                      <td className="num">
                        <ScorePill value={s.score} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {people.length > STUDENT_LIMIT ? (
              <button type="button" className="adm-btn adm-btn-small adm-more" onClick={() => setShowAll((value) => !value)}>
                {showAll ? "Show fewer" : `Show all ${formatNumber(people.length)} students`}
              </button>
            ) : null}
          </>
        ) : (
          <Empty>No student opened {subject.title} in this period.</Empty>
        )}
      </Card>
    </div>
  );
}

/* =================================================================== topic */

const STATUS: { key: Outcome; label: string }[] = [
  { key: "Strong", label: "Strong" },
  { key: "On track", label: "On track" },
  { key: "Needs support", label: "Needs support" },
  { key: "In progress", label: "In progress" },
];

export function TopicPage({ filtered, totals, subjectId, topicId }: { filtered: Filtered; totals: Map<string, number>; subjectId: string; topicId: string }) {
  const subject = subjectById[subjectId as SubjectId];
  const index = subject ? subject.topics.findIndex((topic) => topic.id === topicId) : -1;
  const topic = index >= 0 ? subject.topics[index] : null;
  const parts = useMemo(() => topicParts(topicId), [topicId]);
  const partStats = useMemo(() => statsByPart(filtered, topicId), [filtered, topicId]);
  const stat = useMemo(() => statsByTopic(filtered, subjectId).get(topicId) ?? EMPTY_STAT, [filtered, subjectId, topicId]);
  const outcomes = useMemo(() => topicOutcomes(filtered, topicId, totals), [filtered, topicId, totals]);
  const people = useMemo(() => statsByStudent(filtered, (row) => row.topic_id === topicId), [filtered, topicId]);
  const cells = useMemo(() => secondsByStudentPart(filtered, topicId), [filtered, topicId]);
  const [showAll, setShowAll] = useState(false);

  if (!subject) return <NotFound what="Subject" />;
  if (!topic) return <NotFound what="Topic" />;

  const completion = topicCompletion(filtered, topicId, totals);
  const opened = parts.filter((part) => (partStats.get(part.id)?.viewers ?? 0) > 0).length;
  const names = new Map(filtered.students.map((profile) => [profile.id, profile]));
  const counts = new Map<Outcome, number>();
  outcomes.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  const statusTotal = [...counts.values()].reduce((sum, n) => sum + n, 0);

  const maxPart = Math.max(1, ...parts.map((part) => partStats.get(part.id)?.seconds ?? 0));
  const rows = sortBy(
    [...people.entries()].map(([id, s]) => ({ id, s, profile: names.get(id) })).filter((row) => row.profile),
    (row) => row.s.seconds,
    -1,
  );
  const shown = showAll ? rows : rows.slice(0, STUDENT_LIMIT);
  const maxCell = Math.max(1, ...cells.values());
  const prev = index > 0 ? subject.topics[index - 1] : null;
  const next = index < subject.topics.length - 1 ? subject.topics[index + 1] : null;

  return (
    <div className="adm-stack">
      <PageHead
        crumbs={[{ label: "Subjects", to: adminPaths.subjects() }, { label: subject.title, to: adminPaths.subject(subjectId) }, { label: topic.title }]}
        title={topic.title}
        sub={`Topic ${index + 1} of ${subject.topics.length} in ${subject.title} · ${plural(topic.concepts.length, "subtopic")}`}
      />

      <div className="adm-kpis">
        <Kpi icon="users" tone="green" value={formatNumber(stat.students)} label={stat.students === 1 ? "Student" : "Students"} note="opened this topic" />
        <Kpi icon="clock" tone="blue" value={studyTime(stat.seconds)} label="Study time" note={perStudent(stat)} />
        <Kpi icon="pie" tone="violet" value={formatPct(completion)} label="Completion" note="MCQs answered of those available" />
        <Kpi icon="target" tone={band(stat.score) ?? "plain"} value={formatPct(stat.score)} label="Avg. score" note={`${formatNumber(stat.attempts)} MCQs answered`} />
        <Kpi icon="layers" tone="plain" value={`${opened}/${parts.length}`} label="Parts opened" note="subtopics and pages anyone opened" />
      </div>

      {statusTotal ? (
        <Card title="Where students are" icon="pie">
          <div className="adm-status-bar" role="img" aria-label={STATUS.map((s) => `${s.label}: ${counts.get(s.key) ?? 0}`).join(", ")}>
            {STATUS.map((s) => {
              const n = counts.get(s.key) ?? 0;
              return n ? <span key={s.key} className={OUTCOME_CLASS[s.key]} style={{ flexGrow: n }} title={`${s.label}: ${n}`} /> : null;
            })}
          </div>
          <ul className="adm-status-legend">
            {STATUS.map((s) => (
              <li key={s.key}>
                <span className={`adm-dot ${OUTCOME_CLASS[s.key]}`} aria-hidden="true" />
                {s.label} <strong>{counts.get(s.key) ?? 0}</strong>
                <span className="adm-muted"> ({formatPct(pct(counts.get(s.key) ?? 0, statusTotal))})</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card title="Time by subtopic" icon="clock" subtitle="How many students opened each part of the topic, and how long they spent there.">
        <div className="adm-table-wrap">
          <table className="adm-table adm-parts">
            <caption className="sr-only">Students, time and MCQs for each part of {topic.title}</caption>
            <thead>
              <tr>
                <th scope="col">Subtopic</th>
                <th scope="col">Students opened</th>
                <th scope="col">Total time</th>
                <th scope="col" className="num">
                  Per student
                </th>
                <th scope="col" className="num">
                  MCQs
                </th>
                <th scope="col" className="num">
                  Score
                </th>
              </tr>
            </thead>
            <tbody>
              {parts.map((part) => {
                const s = partStats.get(part.id) ?? EMPTY_STAT;
                const reach = pct(s.viewers, stat.students);
                return (
                  <tr key={part.id} className={s.viewers || s.attempts ? undefined : "is-idle"}>
                    <th scope="row">
                      <span className={`adm-part-dot is-${part.kind}`} aria-hidden="true" />
                      {part.title}
                      {part.kind !== "concept" ? <span className="adm-part-kind">page</span> : null}
                    </th>
                    <td>
                      {s.viewers ? (
                        <span className="adm-progress">
                          <Meter value={reach} tone="accent" />
                          <span>
                            {s.viewers}/{stat.students}
                          </span>
                        </span>
                      ) : (
                        <span className="adm-muted">Nobody yet</span>
                      )}
                    </td>
                    <td>{s.seconds ? <ShareBar value={s.seconds} max={maxPart} label={formatTime(s.seconds)} tone="violet" /> : <span className="adm-muted">—</span>}</td>
                    <td className="num">{s.viewers ? formatTime(s.avgSeconds) : <span className="adm-muted">—</span>}</td>
                    <td className="num">{s.attempts ? `${s.correct}/${s.attempts}` : <span className="adm-muted">—</span>}</td>
                    <td className="num">
                      <ScorePill value={s.score} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Each student's time per subtopic" icon="users" subtitle={rows.length ? "Darker cells mean more time. Select a student for their full progress." : undefined}>
        {rows.length ? (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table adm-matrix">
                <caption className="sr-only">Active time per student for each part of {topic.title}</caption>
                <thead>
                  <tr>
                    <th scope="col" className="adm-matrix-name">
                      Student
                    </th>
                    <th scope="col" className="num">
                      Total
                    </th>
                    {parts.map((part) => (
                      <th key={part.id} scope="col" className="adm-matrix-part" title={part.title}>
                        <span>{part.title}</span>
                      </th>
                    ))}
                    <th scope="col" className="num">
                      Score
                    </th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(({ id, s, profile }) => (
                    <tr key={id} className="adm-click-row" onClick={() => navigate(adminPaths.student(id))}>
                      <th scope="row" className="adm-matrix-name">
                        <Link to={adminPaths.student(id)} className="adm-name" onClick={(event) => event.stopPropagation()}>
                          {profile!.full_name}
                        </Link>
                        <span className="adm-sub">{profile!.roll_no}</span>
                      </th>
                      <td className="num adm-strong">{formatTime(s.seconds)}</td>
                      {parts.map((part) => (
                        <HeatCell key={part.id} seconds={cells.get(`${id}|${part.id}`) ?? 0} max={maxCell} />
                      ))}
                      <td className="num">
                        <ScorePill value={s.score} />
                      </td>
                      <td>
                        <OutcomePill value={outcomes.get(id) ?? "Not started"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > STUDENT_LIMIT ? (
              <button type="button" className="adm-btn adm-btn-small adm-more" onClick={() => setShowAll((value) => !value)}>
                {showAll ? "Show fewer" : `Show all ${formatNumber(rows.length)} students`}
              </button>
            ) : null}
          </>
        ) : (
          <Empty>No student opened this topic in this period.</Empty>
        )}
      </Card>

      <nav className="adm-prevnext" aria-label="Other topics">
        {prev ? (
          <Link to={adminPaths.topic(subjectId, prev.id)} className="adm-prevnext-link">
            <span className="adm-muted">← Previous topic</span>
            <strong>{prev.title}</strong>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={adminPaths.topic(subjectId, next.id)} className="adm-prevnext-link is-next">
            <span className="adm-muted">Next topic →</span>
            <strong>{next.title}</strong>
          </Link>
        ) : null}
      </nav>
    </div>
  );
}
