import { Fragment, useEffect, useMemo, useState } from "react";
import {
  band,
  byStudent,
  conceptTitle,
  downloadCsv,
  forStudent,
  formatDate,
  formatNumber,
  formatPct,
  formatTime,
  isoDay,
  pct,
  relativeTime,
  statsByPart,
  studentProfileDetail,
  subjectTitle,
  toCsv,
  topicParts,
  topicTitle,
  type Filtered,
  type Filters,
  type Outcome,
  type StudentRow,
} from "../../lib/admin";
import { navigate } from "../../router";
import {
  adminPaths,
  Card,
  Empty,
  fileStamp,
  Icon,
  INACTIVE,
  initials,
  isInactive,
  Kpi,
  Link,
  longDay,
  Meter,
  OUTCOME_CLASS,
  OutcomePill,
  PageHead,
  plural,
  ScoreBadge,
  ScorePill,
  ShareBar,
  SHOW_SLUGS,
  SortHeader,
  sortBy,
  studyTime,
  TopicResult,
  useSort,
  type IconName,
  type StudentShow,
} from "./ui";

/** /admin/students: everyone, with quick filters. /admin/students/<id>: one student's full progress. */

type StudentKey = "name" | "rollNo" | "batch" | "seconds" | "topicsViewed" | "completion" | "score" | "outcome" | "lastSeen";
const OUTCOMES: Outcome[] = ["Needs support", "In progress", "On track", "Strong", "Not started"];
const OUTCOME_ORDER: Record<Outcome, number> = { "Needs support": 0, "In progress": 1, "On track": 2, Strong: 3, "Not started": 4 };
const PAGE_SIZE = 25;

type Insight = { outcome: Outcome; completion: number | null };

export function StudentsPage({ filtered, filters, insights, show, inactiveOk }: { filtered: Filtered; filters: Filters; insights: Map<string, Insight>; show: StudentShow; inactiveOk: boolean }) {
  const onShow = (value: StudentShow) => navigate(value === "All" ? adminPaths.students() : adminPaths.students(SHOW_SLUGS[value]), { replace: true });
  const onSelect = (id: string) => navigate(adminPaths.student(id));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [sort, onSort] = useSort<StudentKey>({ key: "seconds", dir: -1 }, ["name", "rollNo", "batch"]);
  const all = useMemo(() => byStudent(filtered), [filtered]);
  const query = search.trim().toLowerCase();
  const insight = (id: string): Insight => insights.get(id) ?? { outcome: "Not started", completion: null };
  const now = Date.now();
  const only = show === INACTIVE && !inactiveOk ? "All" : show;
  const matches = (row: StudentRow, value: StudentShow) => value === "All" || (value === INACTIVE ? isInactive(row.lastSeen, now) : insight(row.id).outcome === value);
  const choices: StudentShow[] = ["All", ...OUTCOMES, ...(inactiveOk ? [INACTIVE] : [])];

  const counts = useMemo(() => {
    const map = new Map<StudentShow, number>([["All", all.length]]);
    all.forEach((row) => map.set(insight(row.id).outcome, (map.get(insight(row.id).outcome) ?? 0) + 1));
    map.set(INACTIVE, all.filter((row) => isInactive(row.lastSeen, now)).length);
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, insights]);

  const rows = useMemo(() => {
    const found = all.filter(
      (row) =>
        matches(row, only) &&
        (!query || [row.name, row.rollNo, row.email].some((value) => value.toLowerCase().includes(query))),
    );
    const value = (row: StudentRow): unknown =>
      sort.key === "completion" ? insight(row.id).completion : sort.key === "outcome" ? OUTCOME_ORDER[insight(row.id).outcome] : row[sort.key];
    return sortBy(found, value, sort.dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, query, only, sort, insights]);

  useEffect(() => setPage(0), [query, only, sort, filtered]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const shown = rows.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const maxSeconds = Math.max(1, ...all.map((row) => row.seconds));

  function exportCsv() {
    downloadCsv(
      `students_${fileStamp(filters)}.csv`,
      toCsv(
        ["Name", "Email", "NIAT ID", "University", "Batch", "Active minutes", "Topics viewed", "MCQ attempts", "MCQ correct", "Score %", "Last seen"],
        rows.map((row) => [row.name, row.email, row.rollNo, row.university, row.batch, Math.round(row.seconds / 60), row.topicsViewed, row.attempts, row.correct, row.score, row.lastSeen ?? ""]),
      ),
    );
  }

  return (
    <div className="adm-stack">
    <PageHead title="Students" sub="Select a student to see their time and progress in every subject, topic and subtopic." />
    <Card
      title="All students"
      icon="users"
      subtitle={`${formatNumber(rows.length)} of ${formatNumber(all.length)} shown`}
      actions={
        <button type="button" className="adm-btn adm-btn-small" onClick={exportCsv} disabled={!rows.length}>
          <Icon name="download" /> Download CSV
        </button>
      }
    >
      <div className="adm-toolbar">
        <label className="adm-search">
          <Icon name="search" />
          <span className="sr-only">Search students</span>
          <input type="search" placeholder="Search name, NIAT ID or email" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="adm-quick" role="group" aria-label="Show students by outcome">
          {choices.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={only === value}
              className={`adm-qchip${value === "All" ? "" : value === INACTIVE ? " is-progress" : ` ${OUTCOME_CLASS[value]}`}`}
              onClick={() => onShow(value)}
            >
              {value} <span className="adm-qchip-n">{formatNumber(counts.get(value) ?? 0)}</span>
            </button>
          ))}
        </div>
      </div>

      {all.length === 0 ? (
        <Empty>No students have signed up for these filters yet.</Empty>
      ) : rows.length === 0 ? (
        <Empty>No students match this search{only !== "All" ? ` and the “${only}” filter` : ""}.</Empty>
      ) : (
        <>
          <div className="adm-table-wrap adm-table-tall">
            <table className="adm-table adm-students">
              <caption className="sr-only">Students. Select a name to open their details.</caption>
              <thead>
                <tr>
                  <SortHeader label="Student" sortKey="name" sort={sort} onSort={onSort} />
                  <SortHeader label="NIAT ID" sortKey="rollNo" sort={sort} onSort={onSort} />
                  <SortHeader label="Batch" sortKey="batch" sort={sort} onSort={onSort} />
                  <SortHeader label="Active time" sortKey="seconds" sort={sort} onSort={onSort} num />
                  <SortHeader label="Topics" sortKey="topicsViewed" sort={sort} onSort={onSort} num />
                  <SortHeader label="Completion" sortKey="completion" sort={sort} onSort={onSort} num />
                  <SortHeader label="Score" sortKey="score" sort={sort} onSort={onSort} num />
                  <SortHeader label="Outcome" sortKey="outcome" sort={sort} onSort={onSort} />
                  <SortHeader label="Last seen" sortKey="lastSeen" sort={sort} onSort={onSort} />
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => {
                  const info = insight(row.id);
                  return (
                    <tr key={row.id} className="adm-click-row" onClick={() => onSelect(row.id)}>
                      <th scope="row">
                        <Link to={adminPaths.student(row.id)} className="adm-name" onClick={(event) => event.stopPropagation()}>
                          {row.name}
                        </Link>
                        <span className="adm-sub">{row.email}</span>
                      </th>
                      <td className="adm-nowrap">{row.rollNo}</td>
                      <td className="adm-nowrap">{row.batch || "—"}</td>
                      <td className="num">
                        <span className="adm-cell-bar">
                          <Meter value={row.seconds} max={maxSeconds} tone="accent" />
                          <span>{formatTime(row.seconds)}</span>
                        </span>
                      </td>
                      <td className="num">{formatNumber(row.topicsViewed)}</td>
                      <td className="num">{formatPct(info.completion)}</td>
                      <td className="num">
                        <ScoreBadge value={row.score} />
                      </td>
                      <td>
                        <OutcomePill value={info.outcome} />
                      </td>
                      <td className="adm-nowrap" title={formatDate(row.lastSeen, true)}>
                        {row.lastSeen ? relativeTime(row.lastSeen, now) : <span className="adm-muted">Never</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {pages > 1 ? (
            <nav className="adm-pager" aria-label="Student pages">
              <span className="adm-muted">
                {formatNumber(page * PAGE_SIZE + 1)}–{formatNumber(Math.min(rows.length, (page + 1) * PAGE_SIZE))} of {formatNumber(rows.length)}
              </span>
              <div className="adm-pager-buttons">
                <button type="button" className="adm-btn adm-btn-small" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>
                  ← Previous
                </button>
                <span className="adm-pager-page">
                  Page {page + 1} of {pages}
                </span>
                <button type="button" className="adm-btn adm-btn-small" disabled={page >= pages - 1} onClick={() => setPage((value) => value + 1)}>
                  Next →
                </button>
              </div>
            </nav>
          ) : null}
        </>
      )}
      <p className="adm-foot">
        Completion: MCQs answered out of those available in the subjects the student has opened. Outcome: In progress until half a topic's MCQs are answered, then Needs support (below
        50%), On track (50–79%) or Strong (80% +).
      </p>
    </Card>
    </div>
  );
}

type ActivityEvent = { at: string; icon: IconName; tone: string; title: string; meta: string };

/** Everything the student did in the period, newest first, grouped by day. */
export function StudentActivity({ filtered, studentId }: { filtered: Filtered; studentId: string }) {
  const events: ActivityEvent[] = [];
  filtered.sessions
    .filter((row) => row.user_id === studentId)
    .forEach((row) => {
      const concept = conceptTitle(row.topic_id, row.concept_id);
      events.push({
        at: row.started_at,
        icon: "book",
        tone: "green",
        title: `Opened ${topicTitle(row.topic_id)}${concept ? ` › ${concept}` : ""}`,
        meta: `${subjectTitle(row.subject_id)} · ${formatTime(row.active_seconds)} active`,
      });
    });
  // MCQ answers: one line per topic per day.
  const answered = new Map<string, { at: string; subjectId: string; topicId: string; attempts: number; correct: number }>();
  filtered.attempts
    .filter((row) => row.user_id === studentId)
    .forEach((row) => {
      const key = `${isoDay(new Date(row.created_at))}|${row.topic_id}`;
      const entry = answered.get(key) ?? { at: row.created_at, subjectId: row.subject_id, topicId: row.topic_id, attempts: 0, correct: 0 };
      entry.attempts += 1;
      if (row.is_correct) entry.correct += 1;
      if (row.created_at > entry.at) entry.at = row.created_at;
      answered.set(key, entry);
    });
  answered.forEach((entry) =>
    events.push({
      at: entry.at,
      icon: "target",
      tone: band(pct(entry.correct, entry.attempts)) ?? "plain",
      title: `Answered ${plural(entry.attempts, "MCQ")} in ${topicTitle(entry.topicId)}`,
      meta: `${subjectTitle(entry.subjectId)} · ${entry.correct} correct (${formatPct(pct(entry.correct, entry.attempts))})`,
    }),
  );
  events.sort((a, b) => b.at.localeCompare(a.at));
  if (!events.length) return <Empty>No activity in this period.</Empty>;

  const days = new Map<string, ActivityEvent[]>();
  events.slice(0, 150).forEach((event) => {
    const day = isoDay(new Date(event.at));
    if (!days.has(day)) days.set(day, []);
    days.get(day)!.push(event);
  });
  return (
    <div className="adm-timeline">
      {[...days.entries()].map(([day, list]) => (
        <section key={day} className="adm-timeline-day" aria-label={longDay(day)}>
          <h3 className="adm-timeline-date">{longDay(day)}</h3>
          <ul>
            {list.map((event, index) => (
              <li key={index}>
                <span className={`adm-timeline-icon is-${event.tone}`} aria-hidden="true">
                  <Icon name={event.icon} />
                </span>
                <span className="adm-timeline-body">
                  <span className="adm-timeline-title">{event.title}</span>
                  <span className="adm-timeline-meta">{event.meta}</span>
                </span>
                <time className="adm-timeline-time" dateTime={event.at}>
                  {new Date(event.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                </time>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {events.length > 150 ? <p className="adm-foot">Showing the latest 150 of {formatNumber(events.length)} events.</p> : null}
    </div>
  );
}


/* ============================================================ student page */

export function StudentPage({ filtered, studentId, totals, subjectFilter }: { filtered: Filtered; studentId: string; totals: Map<string, number>; subjectFilter: string }) {
  const profile = filtered.students.find((row) => row.id === studentId);
  const detail = useMemo(() => studentProfileDetail(filtered, studentId, totals, subjectFilter), [filtered, studentId, totals, subjectFilter]);
  const mine = useMemo(() => forStudent(filtered, studentId), [filtered, studentId]);
  // Subjects start open; topics open on demand to show their subtopics.
  const [closedSubjects, setClosedSubjects] = useState<Set<string>>(new Set());
  const [openTopics, setOpenTopics] = useState<Set<string>>(new Set());
  const now = Date.now();

  if (!profile) {
    return (
      <div className="adm-stack">
        <PageHead crumbs={[{ label: "Students", to: adminPaths.students() }, { label: "Not found" }]} title="Student not found" />
        <Empty>This student isn't in the current filters. Reset the filters or go back to the students list.</Empty>
      </div>
    );
  }

  const activeDays = new Set(mine.sessions.map((row) => isoDay(new Date(row.started_at)))).size;
  const started = detail.topics.filter((topic) => topic.outcome !== "Not started");
  const lastActive = [...mine.sessions.map((row) => row.started_at), ...mine.attempts.map((row) => row.created_at)].sort().pop() ?? null;
  const scoreTone = band(detail.score) ?? "plain";
  const subjects = [...detail.subjects].sort((a, b) => b.seconds - a.seconds || subjectTitle(a.subjectId).localeCompare(subjectTitle(b.subjectId)));
  const maxSubject = Math.max(1, ...subjects.map((row) => row.seconds));

  const toggle = (set: Set<string>, key: string) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  };
  const allTopicKeys = detail.topics.filter((topic) => topic.outcome !== "Not started").map((topic) => topic.topicId);
  const expandedAll = allTopicKeys.length > 0 && allTopicKeys.every((key) => openTopics.has(key));

  return (
    <div className="adm-stack">
      <PageHead
        crumbs={[{ label: "Students", to: adminPaths.students() }, { label: profile.full_name }]}
        icon={
          <span className="adm-avatar adm-avatar-xl" aria-hidden="true">
            {initials(profile.full_name)}
          </span>
        }
        title={profile.full_name}
        sub={
          <>
            {profile.email} · NIAT ID {profile.roll_no}{profile.batch ? ` · Batch ${profile.batch}` : ""}
             · {lastActive ? `Last active ${relativeTime(lastActive, now)}` : "No activity in this period"}
          </>
        }
      />

      <div className="adm-kpis">
        <Kpi icon="clock" tone="green" value={studyTime(detail.seconds)} label="Study time" note={`${plural(activeDays, "active day")} · ${plural(mine.sessions.length, "visit")}`} />
        <Kpi icon="layers" tone="violet" value={formatNumber(started.length)} label={started.length === 1 ? "Topic started" : "Topics started"} note={`of ${formatNumber(detail.topics.length)} in their subjects`} />
        <Kpi icon="pie" tone="blue" value={formatPct(detail.completion)} label="Completion" note="MCQs answered of those available" />
        <Kpi icon="target" tone={scoreTone} value={formatPct(detail.score)} label="Avg. score" note={`${formatNumber(mine.attempts.length)} MCQs answered`} />
        <Kpi icon="book" tone="plain" value={formatNumber(subjects.length)} label={subjects.length === 1 ? "Subject" : "Subjects"} note="opened in this period" />
      </div>

      <Card
        title="Progress by subject, topic and subtopic"
        icon="book"
        subtitle="Select a topic to see the time spent on each of its subtopics."
        actions={
          allTopicKeys.length ? (
            <button type="button" className="adm-btn adm-btn-small" onClick={() => setOpenTopics(expandedAll ? new Set() : new Set(allTopicKeys))}>
              {expandedAll ? "Collapse all" : "Expand all"}
            </button>
          ) : null
        }
      >
        {subjects.length ? (
          <div className="adm-table-wrap">
            <table className="adm-table adm-tree">
              <caption className="sr-only">Time, progress and score per subject, topic and subtopic</caption>
              <thead>
                <tr>
                  <th scope="col">Subject / topic / subtopic</th>
                  <th scope="col">Time spent</th>
                  <th scope="col" className="num">
                    Progress
                  </th>
                  <th scope="col" className="num">
                    MCQs
                  </th>
                  <th scope="col">Result</th>
                  <th scope="col" className="adm-col-last">
                    Last active
                  </th>
                </tr>
              </thead>
              {subjects.map((subject) => {
                const open = !closedSubjects.has(subject.subjectId);
                const topics = detail.topics.filter((topic) => topic.subjectId === subject.subjectId);
                const startedHere = topics.filter((topic) => topic.outcome !== "Not started").length;
                const maxTopic = Math.max(1, ...topics.map((topic) => topic.seconds));
                return (
                  <tbody key={subject.subjectId}>
                    <tr className="adm-tree-row is-l1">
                      <th scope="rowgroup">
                        <button type="button" className="adm-group-toggle" aria-expanded={open} onClick={() => setClosedSubjects((set) => toggle(set, subject.subjectId))}>
                          <span className={open ? "adm-caret is-open" : "adm-caret"} aria-hidden="true">
                            <Icon name="chevronRight" />
                          </span>
                          {subjectTitle(subject.subjectId)}
                        </button>
                      </th>
                      <td>
                        <ShareBar value={subject.seconds} max={maxSubject} label={formatTime(subject.seconds)} />
                      </td>
                      <td className="num">
                        {startedHere}/{topics.length} topics
                      </td>
                      <td className="num">
                        {subject.correct}/{subject.answered}
                      </td>
                      <td>
                        <ScorePill value={subject.score} />
                      </td>
                      <td className="adm-col-last adm-muted">{formatPct(subject.completion)} done</td>
                    </tr>
                    {open
                      ? topics.map((topic) => {
                          const parts = topicParts(topic.topicId);
                          const stats = statsByPart(mine, topic.topicId);
                          const opened = parts.filter((part) => (stats.get(part.id)?.seconds ?? 0) > 0).length;
                          const topicOpen = openTopics.has(topic.topicId);
                          const canOpen = topic.outcome !== "Not started";
                          const maxPart = Math.max(1, ...parts.map((part) => stats.get(part.id)?.seconds ?? 0));
                          return (
                            <Fragment key={topic.topicId}>
                              <tr className={`adm-tree-row is-l2${canOpen ? "" : " is-idle"}`}>
                                <th scope="row">
                                  {canOpen ? (
                                    <button type="button" className="adm-group-toggle" aria-expanded={topicOpen} onClick={() => setOpenTopics((set) => toggle(set, topic.topicId))}>
                                      <span className={topicOpen ? "adm-caret is-open" : "adm-caret"} aria-hidden="true">
                                        <Icon name="chevronRight" />
                                      </span>
                                      {topicTitle(topic.topicId)}
                                    </button>
                                  ) : (
                                    <span className="adm-tree-idle">{topicTitle(topic.topicId)}</span>
                                  )}
                                </th>
                                <td>{topic.seconds ? <ShareBar value={topic.seconds} max={maxTopic} label={formatTime(topic.seconds)} tone="blue" /> : <span className="adm-muted">—</span>}</td>
                                <td className="num">{canOpen ? `${opened}/${parts.length} parts` : <span className="adm-muted">—</span>}</td>
                                <td className="num">{topic.attempts ? `${topic.correct}/${topic.attempts}` : <span className="adm-muted">—</span>}</td>
                                <td>
                                  <TopicResult outcome={topic.outcome} attempts={topic.attempts} correct={topic.correct} />
                                </td>
                                <td className="adm-col-last adm-nowrap adm-muted">{topic.lastActive ? relativeTime(topic.lastActive, now) : "—"}</td>
                              </tr>
                              {topicOpen
                                ? parts.map((part) => {
                                    const stat = stats.get(part.id);
                                    return (
                                      <tr key={part.id} className={`adm-tree-row is-l3${stat?.seconds || stat?.attempts ? "" : " is-idle"}`}>
                                        <th scope="row">
                                          <span className={`adm-part-dot is-${part.kind}`} aria-hidden="true" />
                                          {part.title}
                                        </th>
                                        <td>{stat?.seconds ? <ShareBar value={stat.seconds} max={maxPart} label={formatTime(stat.seconds)} tone="violet" /> : <span className="adm-muted">Not opened</span>}</td>
                                        <td className="num adm-muted">{stat?.visits ? plural(stat.visits, "visit") : ""}</td>
                                        <td className="num">{stat?.attempts ? `${stat.correct}/${stat.attempts}` : <span className="adm-muted">—</span>}</td>
                                        <td>{stat?.attempts ? <ScorePill value={stat.score} /> : null}</td>
                                        <td className="adm-col-last adm-nowrap adm-muted">{stat?.lastActive ? relativeTime(stat.lastActive, now) : ""}</td>
                                      </tr>
                                    );
                                  })
                                : null}
                            </Fragment>
                          );
                        })
                      : null}
                  </tbody>
                );
              })}
            </table>
          </div>
        ) : (
          <Empty>No activity in this period yet.</Empty>
        )}
        <p className="adm-foot">
          Time spent counts only active time on each page. Progress for a topic is how many of its parts (overview, subtopics, revision, practice, question bank) the student opened.
        </p>
      </Card>

      <Card title="Activity" icon="activity" subtitle="Everything the student did in this period, newest first.">
        <div className="adm-scroll">
          <StudentActivity filtered={filtered} studentId={studentId} />
        </div>
      </Card>
    </div>
  );
}
