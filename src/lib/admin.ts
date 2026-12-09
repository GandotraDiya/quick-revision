import { subjectById, topicById } from "../data/catalog";
import type { SubjectId, TopicId } from "../types";
import type { McqAttempt, Profile, ViewSession } from "./db";
import { supabase } from "./supabase";

/**
 * Data and sums for the admin dashboard. Everything is read from the tables with the admin's own session:
 * the database's row level security only returns other students' rows to admins.
 *
 * The dashboard sums the raw tables itself (rather than reading student_summary and topic_summary), because
 * those views add up all time, and every number here has to follow the date range filter.
 */

export type SessionRow = Pick<ViewSession, "user_id" | "subject_id" | "topic_id" | "concept_id" | "page_path" | "started_at" | "active_seconds">;
export type AttemptRow = Pick<McqAttempt, "user_id" | "subject_id" | "topic_id" | "concept_id" | "question_key" | "is_correct" | "created_at">;

export type AdminData = {
  profiles: Profile[];
  sessions: SessionRow[];
  attempts: AttemptRow[];
};

export type Filters = {
  university: string;
  batch: string;
  subject: string;
  /** yyyy-mm-dd, inclusive, in the admin's local time. */
  from: string;
  to: string;
};

const PAGE = 1000;

/** Reads every row (PostgREST returns at most 1000 per request). */
async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

export function rangeBounds(from: string, to: string) {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

export async function loadAdminData(from: string, to: string): Promise<AdminData> {
  if (!supabase) throw new Error("Supabase isn't set up.");
  const client = supabase;
  const { start, end } = rangeBounds(from, to);
  const [profiles, sessions, attempts] = await Promise.all([
    fetchAll<Profile>((a, b) => client.from("profiles").select("*").order("created_at").range(a, b)),
    fetchAll<SessionRow>((a, b) =>
      client
        .from("view_sessions")
        .select("user_id, subject_id, topic_id, concept_id, page_path, started_at, active_seconds")
        .gte("started_at", start)
        .lt("started_at", end)
        .order("started_at")
        .range(a, b),
    ),
    fetchAll<AttemptRow>((a, b) =>
      client
        .from("mcq_attempts")
        .select("user_id, subject_id, topic_id, concept_id, question_key, is_correct, created_at")
        .gte("created_at", start)
        .lt("created_at", end)
        .order("created_at")
        .range(a, b),
    ),
  ]);
  return { profiles: withUniversity(profiles), sessions, attempts };
}

/** A student may have no university (null in the database): the dashboards treat it as "". */
export function withUniversity(profiles: Profile[]): Profile[] {
  return profiles.map((profile) => (profile.university == null ? { ...profile, university: "" } : profile));
}

/* ------------------------------------------------------------------ helpers */

export function subjectTitle(id: string) {
  return subjectById[id as SubjectId]?.title ?? id;
}

export function topicTitle(id: string) {
  return topicById[id as TopicId]?.title ?? id;
}

/** "1 h 05 m", "12 m", "<1 m" or "0 m". */
export function formatTime(seconds: number) {
  const total = Math.round(seconds);
  if (total <= 0) return "0 m";
  if (total < 60) return "<1 m";
  const minutes = Math.floor(total / 60);
  const hours = Math.floor(minutes / 60);
  if (!hours) return `${minutes} m`;
  return `${hours} h ${String(minutes % 60).padStart(2, "0")} m`;
}

/** A percentage with one decimal (71.4), or null when there is nothing to divide by. */
export function pct(part: number, whole: number): number | null {
  return whole ? Math.round((part / whole) * 1000) / 10 : null;
}

export function formatPct(value: number | null) {
  return value == null ? "–" : `${value.toFixed(1)}%`;
}

/** 1234 → "1,234". */
export function formatNumber(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

/** "just now", "12 m ago", "2 h ago", "3 d ago", then the date. */
export function relativeTime(iso: string | null | undefined, now = Date.now()) {
  if (!iso) return "–";
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  if (seconds < 30 * 86400) return `${Math.floor(seconds / 86400)} d ago`;
  return formatDate(iso);
}

/** Score bands used for colour everywhere: below 50, 50–79, 80 and above. */
export type Band = "low" | "mid" | "high";
export function band(score: number | null): Band | null {
  if (score == null) return null;
  return score < 50 ? "low" : score < 80 ? "mid" : "high";
}

export function conceptTitle(topicId: string, conceptId: string | null) {
  if (!conceptId) return null;
  return topicById[topicId as TopicId]?.concepts.find((concept) => concept.id === conceptId)?.title ?? conceptId;
}

export function formatDate(iso: string | null | undefined, withTime = false) {
  if (!iso) return "–";
  const date = new Date(iso);
  return withTime
    ? date.toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function isoDay(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

/* ------------------------------------------------------------ filtered data */

export type Filtered = {
  students: Profile[];
  studentIds: Set<string>;
  sessions: SessionRow[];
  attempts: AttemptRow[];
  newStudents: number;
};

/** Applies the University / Batch / Subject filters. Admin accounts are never counted as students. */
export function applyFilters(data: AdminData, filters: Filters): Filtered {
  const students = data.profiles.filter(
    (profile) =>
      profile.role === "student" &&
      (!filters.university || profile.university === filters.university) &&
      (!filters.batch || (profile.batch ?? "") === filters.batch),
  );
  const studentIds = new Set(students.map((profile) => profile.id));
  const bySubject = <T extends { user_id: string; subject_id: string }>(rows: T[]) =>
    rows.filter((row) => studentIds.has(row.user_id) && (!filters.subject || row.subject_id === filters.subject));
  const { start, end } = rangeBounds(filters.from, filters.to);
  return {
    students,
    studentIds,
    sessions: bySubject(data.sessions),
    attempts: bySubject(data.attempts),
    newStudents: students.filter((profile) => profile.created_at >= start && profile.created_at < end).length,
  };
}

/* ----------------------------------------------------------------- overview */

export function overview(f: Filtered) {
  const active = new Set(f.sessions.map((row) => row.user_id));
  const seconds = f.sessions.reduce((sum, row) => sum + (row.active_seconds ?? 0), 0);
  const correct = f.attempts.filter((row) => row.is_correct).length;
  return {
    students: f.students.length,
    newStudents: f.newStudents,
    active: active.size,
    avgSeconds: active.size ? seconds / active.size : 0,
    score: pct(correct, f.attempts.length),
    attempts: f.attempts.length,
  };
}

/* ------------------------------------------------------- university/batch */

export type PlaceRow = { university: string; batch: string; students: number; active: number; avgSeconds: number; score: number | null; attempts: number };

export function byPlace(f: Filtered): PlaceRow[] {
  const groups = new Map<string, { university: string; batch: string; ids: Set<string> }>();
  f.students.forEach((profile) => {
    const university = profile.university || "No university";
    const key = `${university}\u0000${profile.batch ?? ""}`;
    if (!groups.has(key)) groups.set(key, { university, batch: profile.batch ?? "", ids: new Set() });
    groups.get(key)!.ids.add(profile.id);
  });
  return [...groups.values()]
    .map(({ university, batch, ids }) => {
      const sessions = f.sessions.filter((row) => ids.has(row.user_id));
      const attempts = f.attempts.filter((row) => ids.has(row.user_id));
      const active = new Set(sessions.map((row) => row.user_id)).size;
      const seconds = sessions.reduce((sum, row) => sum + row.active_seconds, 0);
      return {
        university,
        batch,
        students: ids.size,
        active,
        avgSeconds: active ? seconds / active : 0,
        attempts: attempts.length,
        score: pct(attempts.filter((row) => row.is_correct).length, attempts.length),
      };
    })
    .sort((a, b) => a.university.localeCompare(b.university) || a.batch.localeCompare(b.batch));
}

/* ------------------------------------------------------------ subject/topic */

/** Below these, a topic is highlighted. */
export const LOW_SCORE = 50;
export const LOW_SECONDS = 5 * 60;

export type TopicRow = {
  subjectId: string;
  topicId: string;
  students: number;
  totalSeconds: number;
  avgSeconds: number;
  attempts: number;
  score: number | null;
  lowScore: boolean;
  lowTime: boolean;
};

export function byTopic(f: Filtered): TopicRow[] {
  const groups = new Map<string, { subjectId: string; topicId: string; users: Set<string>; seconds: number; viewers: Set<string>; attempts: number; correct: number }>();
  const group = (subjectId: string, topicId: string) => {
    const key = `${subjectId}/${topicId}`;
    if (!groups.has(key)) groups.set(key, { subjectId, topicId, users: new Set(), seconds: 0, viewers: new Set(), attempts: 0, correct: 0 });
    return groups.get(key)!;
  };
  f.sessions.forEach((row) => {
    const g = group(row.subject_id, row.topic_id);
    g.users.add(row.user_id);
    g.viewers.add(row.user_id);
    g.seconds += row.active_seconds;
  });
  f.attempts.forEach((row) => {
    const g = group(row.subject_id, row.topic_id);
    g.users.add(row.user_id);
    g.attempts += 1;
    if (row.is_correct) g.correct += 1;
  });
  return [...groups.values()]
    .map((g) => {
      const avgSeconds = g.viewers.size ? g.seconds / g.viewers.size : 0;
      const score = pct(g.correct, g.attempts);
      return {
        subjectId: g.subjectId,
        topicId: g.topicId,
        students: g.users.size,
        totalSeconds: g.seconds,
        avgSeconds,
        attempts: g.attempts,
        score,
        lowScore: score != null && score < LOW_SCORE,
        lowTime: g.viewers.size > 0 && avgSeconds < LOW_SECONDS,
      };
    })
    .sort((a, b) => subjectTitle(a.subjectId).localeCompare(subjectTitle(b.subjectId)) || topicOrder(a.topicId) - topicOrder(b.topicId));
}

function topicOrder(topicId: string) {
  for (const subject of Object.values(subjectById)) {
    const index = subject.topics.findIndex((topic) => topic.id === topicId);
    if (index >= 0) return index;
  }
  return 999;
}

/* ------------------------------------------------------------------ students */

export type StudentRow = {
  id: string;
  name: string;
  email: string;
  rollNo: string;
  university: string;
  batch: string;
  seconds: number;
  topicsViewed: number;
  attempts: number;
  correct: number;
  score: number | null;
  lastSeen: string | null;
};

export function byStudent(f: Filtered): StudentRow[] {
  const rows = new Map<string, StudentRow & { topics: Set<string> }>();
  f.students.forEach((profile) =>
    rows.set(profile.id, {
      id: profile.id,
      name: profile.full_name,
      email: profile.email,
      rollNo: profile.roll_no,
      university: profile.university,
      batch: profile.batch ?? "",
      seconds: 0,
      topicsViewed: 0,
      attempts: 0,
      correct: 0,
      score: null,
      lastSeen: null,
      topics: new Set(),
    }),
  );
  const seen = (row: StudentRow, at: string) => {
    if (!row.lastSeen || at > row.lastSeen) row.lastSeen = at;
  };
  f.sessions.forEach((session) => {
    const row = rows.get(session.user_id);
    if (!row) return;
    row.seconds += session.active_seconds;
    row.topics.add(session.topic_id);
    seen(row, session.started_at);
  });
  f.attempts.forEach((attempt) => {
    const row = rows.get(attempt.user_id);
    if (!row) return;
    row.attempts += 1;
    if (attempt.is_correct) row.correct += 1;
    seen(row, attempt.created_at);
  });
  return [...rows.values()].map(({ topics, ...row }) => ({ ...row, topicsViewed: topics.size, score: pct(row.correct, row.attempts) }));
}

/* ----------------------------------------------------------------- outcomes */

export type Outcome = "Not started" | "In progress" | "Needs support" | "On track" | "Strong";

/**
 * How many scored MCQs a topic has. The practice-check count comes from the content; the concept challenges
 * live inside the demos, so their count is the number of different challenges any student has answered.
 */
export function questionTotals(allAttempts: AttemptRow[]): Map<string, number> {
  const keys = new Map<string, Set<string>>();
  allAttempts.forEach((row) => {
    if (!keys.has(row.topic_id)) keys.set(row.topic_id, new Set());
    keys.get(row.topic_id)!.add(row.question_key);
  });
  const totals = new Map<string, number>();
  for (const [topicId, set] of keys) {
    const practice = topicById[topicId as TopicId]?.quickCheck.length ?? 0;
    const challenges = [...set].filter((key) => !key.includes("/practice/")).length;
    totals.set(topicId, practice + challenges);
  }
  return totals;
}

export function totalFor(totals: Map<string, number>, topicId: string) {
  return totals.get(topicId) ?? topicById[topicId as TopicId]?.quickCheck.length ?? 0;
}

export function outcome(viewed: boolean, attempts: number, correct: number, total: number): Outcome {
  if (!viewed && attempts === 0) return "Not started";
  if (total === 0 || attempts < total / 2) return "In progress";
  const score = (correct / attempts) * 100;
  if (score < 50) return "Needs support";
  if (score < 80) return "On track";
  return "Strong";
}

export type StudentTopic = {
  subjectId: string;
  topicId: string;
  seconds: number;
  firstStarted: string | null;
  /** The latest page view or MCQ answer on the topic. */
  lastActive: string | null;
  attempts: number;
  correct: number;
  total: number;
  outcome: Outcome;
};

/* ----------------------------------------------------------------------- CSV */

export function toCsv(headers: string[], rows: (string | number | null)[][]) {
  const cell = (value: string | number | null) => {
    let text = value == null ? "" : String(value);
    // A name like "=SUM(…)" must not run as a formula when the file is opened in a spreadsheet.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, csv: string) {
  // The byte-order mark makes Excel read the file as UTF-8.
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* --------------------------------------------------- dashboard summaries */

export type DayActivity = { day: string; students: number; seconds: number };

/** Active students (anyone with a page view that started that day) and their active time, for every day in the range. */
export function dailyActive(f: Filtered, from: string, to: string): DayActivity[] {
  const byDay = new Map<string, { users: Set<string>; seconds: number }>();
  f.sessions.forEach((row) => {
    const day = isoDay(new Date(row.started_at));
    if (!byDay.has(day)) byDay.set(day, { users: new Set(), seconds: 0 });
    const entry = byDay.get(day)!;
    entry.users.add(row.user_id);
    entry.seconds += row.active_seconds;
  });
  const days: DayActivity[] = [];
  const cursor = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  for (let guard = 0; cursor <= end && guard < 800; guard++) {
    const day = isoDay(cursor);
    days.push({ day, students: byDay.get(day)?.users.size ?? 0, seconds: byDay.get(day)?.seconds ?? 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** The first day with any page view or MCQ answer (yyyy-mm-dd), or null. */
export function earliestDay(f: Filtered): string | null {
  let first: string | null = null;
  f.sessions.forEach((row) => {
    if (!first || row.started_at < first) first = row.started_at;
  });
  f.attempts.forEach((row) => {
    if (!first || row.created_at < first) first = row.created_at;
  });
  return first ? isoDay(new Date(first)) : null;
}

export type FunnelStep = { label: string; count: number };

/** Signed up → opened a topic → answered MCQs → scored 50% or more, as distinct students. */
export function funnel(f: Filtered): FunnelStep[] {
  const opened = new Set(f.sessions.map((row) => row.user_id));
  const answers = new Map<string, { attempts: number; correct: number }>();
  f.attempts.forEach((row) => {
    const entry = answers.get(row.user_id) ?? { attempts: 0, correct: 0 };
    entry.attempts += 1;
    if (row.is_correct) entry.correct += 1;
    answers.set(row.user_id, entry);
  });
  const passed = [...answers.values()].filter((entry) => (entry.correct / entry.attempts) * 100 >= LOW_SCORE).length;
  return [
    { label: "Signed up", count: f.students.length },
    { label: "Opened at least one topic", count: opened.size },
    { label: "Attempted MCQs", count: answers.size },
    { label: `Scored ${LOW_SCORE}% or more`, count: passed },
  ];
}

/**
 * Completion per subject: MCQs answered out of those available, summed over every student who opened the
 * subject (students × MCQs in the subject's topics).
 */
export function subjectCompletion(f: Filtered, totals: Map<string, number>): Map<string, number | null> {
  const openers = new Map<string, Set<string>>();
  const add = (subjectId: string, userId: string) => {
    if (!openers.has(subjectId)) openers.set(subjectId, new Set());
    openers.get(subjectId)!.add(userId);
  };
  f.sessions.forEach((row) => add(row.subject_id, row.user_id));
  f.attempts.forEach((row) => add(row.subject_id, row.user_id));
  const answered = new Map<string, Set<string>>();
  f.attempts.forEach((row) => {
    if (!answered.has(row.subject_id)) answered.set(row.subject_id, new Set());
    answered.get(row.subject_id)!.add(`${row.user_id}|${row.question_key}`);
  });
  const out = new Map<string, number | null>();
  for (const [subjectId, users] of openers) {
    const subject = subjectById[subjectId as SubjectId];
    const available = subject ? subject.topics.reduce((sum, topic) => sum + totalFor(totals, topic.id), 0) : 0;
    const possible = available * users.size;
    out.set(subjectId, pct(Math.min(answered.get(subjectId)?.size ?? 0, possible), possible));
  }
  return out;
}

export type SubjectRow = { subjectId: string; students: number; avgSeconds: number; attempts: number; score: number | null };

/** One row per subject: distinct students, time per viewing student, MCQs and score. */
export function bySubject(f: Filtered): SubjectRow[] {
  const groups = new Map<string, { users: Set<string>; viewers: Set<string>; seconds: number; attempts: number; correct: number }>();
  const group = (id: string) => {
    if (!groups.has(id)) groups.set(id, { users: new Set(), viewers: new Set(), seconds: 0, attempts: 0, correct: 0 });
    return groups.get(id)!;
  };
  f.sessions.forEach((row) => {
    const g = group(row.subject_id);
    g.users.add(row.user_id);
    g.viewers.add(row.user_id);
    g.seconds += row.active_seconds;
  });
  f.attempts.forEach((row) => {
    const g = group(row.subject_id);
    g.users.add(row.user_id);
    g.attempts += 1;
    if (row.is_correct) g.correct += 1;
  });
  return [...groups.entries()]
    .map(([subjectId, g]) => ({
      subjectId,
      students: g.users.size,
      avgSeconds: g.viewers.size ? g.seconds / g.viewers.size : 0,
      attempts: g.attempts,
      score: pct(g.correct, g.attempts),
    }))
    .sort((a, b) => subjectTitle(a.subjectId).localeCompare(subjectTitle(b.subjectId)));
}

/** Overall outcome and completion for every student, in one pass over the rows. */
export function studentInsights(f: Filtered, totals: Map<string, number>, subjectFilter: string): Map<string, { outcome: Outcome; completion: number | null }> {
  const sessions = groupBy(f.sessions, (row) => row.user_id);
  const attempts = groupBy(f.attempts, (row) => row.user_id);
  const out = new Map<string, { outcome: Outcome; completion: number | null }>();
  f.students.forEach((profile) => {
    const summary = summarise(sessions.get(profile.id) ?? [], attempts.get(profile.id) ?? [], totals, subjectFilter);
    out.set(profile.id, { outcome: summary.overall, completion: summary.completion });
  });
  return out;
}

function groupBy<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  rows.forEach((row) => {
    const k = key(row);
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(row);
  });
  return map;
}

export type SubjectProgress = { subjectId: string; seconds: number; answered: number; correct: number; available: number; completion: number | null; score: number | null };

/**
 * One student's topics (every topic of each subject they opened), per-subject progress and overall outcome.
 * Completion is MCQs answered out of the MCQs available in those subjects.
 */
function summarise(sessions: SessionRow[], attempts: AttemptRow[], totals: Map<string, number>, subjectFilter: string) {
  const subjectIds = new Set<string>([...sessions.map((row) => row.subject_id), ...attempts.map((row) => row.subject_id)]);
  if (subjectFilter) subjectIds.add(subjectFilter);
  const topics: StudentTopic[] = [];
  for (const subjectId of subjectIds) {
    const subject = subjectById[subjectId as SubjectId];
    const topicIds = new Set<string>(subject ? subject.topics.map((topic) => topic.id) : []);
    sessions.filter((row) => row.subject_id === subjectId).forEach((row) => topicIds.add(row.topic_id));
    attempts.filter((row) => row.subject_id === subjectId).forEach((row) => topicIds.add(row.topic_id));
    for (const topicId of topicIds) {
      const mine = sessions.filter((row) => row.topic_id === topicId);
      const tries = attempts.filter((row) => row.topic_id === topicId);
      const correct = tries.filter((row) => row.is_correct).length;
      const total = Math.max(totalFor(totals, topicId), new Set(tries.map((row) => row.question_key)).size);
      const times = [...mine.map((row) => row.started_at), ...tries.map((row) => row.created_at)].sort();
      const firstStarted = times[0] ?? null;
      topics.push({
        subjectId,
        topicId,
        seconds: mine.reduce((sum, row) => sum + row.active_seconds, 0),
        firstStarted,
        lastActive: times[times.length - 1] ?? null,
        attempts: tries.length,
        correct,
        total,
        outcome: outcome(mine.length > 0, tries.length, correct, total),
      });
    }
  }
  const subjects: SubjectProgress[] = [...subjectIds].map((subjectId) => {
    const list = topics.filter((topic) => topic.subjectId === subjectId);
    const answered = list.reduce((sum, topic) => sum + topic.attempts, 0);
    const correct = list.reduce((sum, topic) => sum + topic.correct, 0);
    const available = list.reduce((sum, topic) => sum + topic.total, 0);
    return {
      subjectId,
      seconds: list.reduce((sum, topic) => sum + topic.seconds, 0),
      answered,
      correct,
      available,
      completion: pct(Math.min(answered, available), available),
      score: pct(correct, answered),
    };
  });
  const started = topics.filter((topic) => topic.outcome !== "Not started");
  const attempted = started.reduce((sum, topic) => sum + topic.attempts, 0);
  const right = started.reduce((sum, topic) => sum + topic.correct, 0);
  const startedTotal = started.reduce((sum, topic) => sum + topic.total, 0);
  const overall: Outcome = started.length === 0 ? "Not started" : outcome(true, attempted, right, startedTotal);
  const answered = subjects.reduce((sum, subject) => sum + subject.answered, 0);
  const available = subjects.reduce((sum, subject) => sum + subject.available, 0);
  return { topics, subjects, overall, completion: pct(Math.min(answered, available), available) };
}

export type StudentProfileDetail = ReturnType<typeof summarise> & { seconds: number; score: number | null };

/** Everything the student drawer shows. */
export function studentProfileDetail(f: Filtered, studentId: string, totals: Map<string, number>, subjectFilter: string): StudentProfileDetail {
  const sessions = f.sessions.filter((row) => row.user_id === studentId);
  const attempts = f.attempts.filter((row) => row.user_id === studentId);
  const summary = summarise(sessions, attempts, totals, subjectFilter);
  return {
    ...summary,
    seconds: sessions.reduce((sum, row) => sum + row.active_seconds, 0),
    score: pct(attempts.filter((row) => row.is_correct).length, attempts.length),
  };
}

/* ------------------------------------------------------------- topic status */

export type TopicStatus = {
  /** Subjects counted: the Subject filter, or every subject any student opened. */
  subjects: string[];
  /** Topics in those subjects. */
  topics: number;
  /** Students with any activity in the range. */
  students: number;
  /** One entry per active student per topic: students × topics. */
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  notAssigned: number;
};

/**
 * Where every active student stands on every topic in scope. Completed: at least half of the topic's MCQs
 * answered. In progress: opened, or fewer MCQs answered. Not started: the student opened the subject but not
 * this topic. Not assigned: the student hasn't opened the subject at all.
 */
export function topicStatus(f: Filtered, totals: Map<string, number>, subjectFilter: string): TopicStatus {
  const active = new Set<string>([...f.sessions.map((row) => row.user_id), ...f.attempts.map((row) => row.user_id)]);
  const scope = subjectFilter
    ? [subjectFilter]
    : [...new Set<string>([...f.sessions.map((row) => row.subject_id), ...f.attempts.map((row) => row.subject_id)])].sort((a, b) => subjectTitle(a).localeCompare(subjectTitle(b)));
  const topicsOf = (subjectId: string) => subjectById[subjectId as SubjectId]?.topics.map((topic) => topic.id) ?? [];
  const topicIds = scope.flatMap(topicsOf);
  const out: TopicStatus = { subjects: scope, topics: topicIds.length, students: active.size, total: 0, completed: 0, inProgress: 0, notStarted: 0, notAssigned: 0 };
  const viewed = new Set(f.sessions.map((row) => `${row.user_id}|${row.topic_id}`));
  const opened = new Set<string>([...f.sessions.map((row) => `${row.user_id}|${row.subject_id}`), ...f.attempts.map((row) => `${row.user_id}|${row.subject_id}`)]);
  const answers = new Map<string, { attempts: number; correct: number }>();
  f.attempts.forEach((row) => {
    const key = `${row.user_id}|${row.topic_id}`;
    const entry = answers.get(key) ?? { attempts: 0, correct: 0 };
    entry.attempts += 1;
    if (row.is_correct) entry.correct += 1;
    answers.set(key, entry);
  });
  for (const userId of active) {
    for (const subjectId of scope) {
      for (const topicId of topicsOf(subjectId)) {
        out.total += 1;
        if (!opened.has(`${userId}|${subjectId}`)) {
          out.notAssigned += 1;
          continue;
        }
        const entry = answers.get(`${userId}|${topicId}`) ?? { attempts: 0, correct: 0 };
        const result = outcome(viewed.has(`${userId}|${topicId}`), entry.attempts, entry.correct, totalFor(totals, topicId));
        if (result === "Not started") out.notStarted += 1;
        else if (result === "In progress") out.inProgress += 1;
        else out.completed += 1;
      }
    }
  }
  return out;
}

/* ------------------------------------------------- subjects, topics, subtopics */

/**
 * The parts of a topic a student can spend time on: its overview, each concept (subtopic), the quick revision,
 * the practice check and the question bank. Time comes from view_sessions; a session without a concept is
 * placed by its page path.
 */
export type PartKind = "overview" | "concept" | "revision" | "practice" | "questions";
export type TopicPart = { id: string; kind: PartKind; title: string };

export function topicParts(topicId: string): TopicPart[] {
  const topic = topicById[topicId as TopicId];
  return [
    { id: "overview", kind: "overview", title: "Topic overview" },
    ...(topic?.concepts ?? []).map((concept) => ({ id: `c:${concept.id}`, kind: "concept" as const, title: concept.title })),
    { id: "revision", kind: "revision", title: "Quick revision" },
    { id: "practice", kind: "practice", title: "Practice check" },
    { id: "questions", kind: "questions", title: "Question bank" },
  ];
}

/** The part of the topic a page belongs to, from its concept id or path. */
export function partOf(conceptId: string | null, pagePath: string | null | undefined): string {
  if (conceptId) return `c:${conceptId}`;
  const path = (pagePath ?? "").replace(/\/+$/, "");
  if (path.endsWith("/revision")) return "revision";
  if (path.endsWith("/practice")) return "practice";
  if (path.endsWith("/questions")) return "questions";
  return "overview";
}

/** MCQs are answered inside a concept (its challenges) or in the practice check. */
export function attemptPart(row: AttemptRow): string {
  return row.concept_id ? `c:${row.concept_id}` : "practice";
}

/** Totals for one group of rows (a subject, a topic, a subtopic, a student…). */
export type Stat = {
  /** Distinct students with any page view or MCQ. */
  students: number;
  /** Distinct students with a page view (time is averaged over these). */
  viewers: number;
  seconds: number;
  avgSeconds: number;
  visits: number;
  attempts: number;
  correct: number;
  score: number | null;
  lastActive: string | null;
};

type Acc = { users: Set<string>; viewers: Set<string>; seconds: number; visits: number; attempts: number; correct: number; last: string | null };

export const EMPTY_STAT: Stat = { students: 0, viewers: 0, seconds: 0, avgSeconds: 0, visits: 0, attempts: 0, correct: 0, score: null, lastActive: null };

/**
 * Adds up sessions and MCQ attempts into groups. Each `key` function returns the group of a
 * row, or null to skip it.
 */
export function rollup(
  f: Pick<Filtered, "sessions" | "attempts">,
  key: { session: (row: SessionRow) => string | null; attempt: (row: AttemptRow) => string | null },
): Map<string, Stat> {
  const groups = new Map<string, Acc>();
  const get = (k: string) => {
    let g = groups.get(k);
    if (!g) groups.set(k, (g = { users: new Set(), viewers: new Set(), seconds: 0, visits: 0, attempts: 0, correct: 0, last: null }));
    return g;
  };
  const seen = (g: Acc, at: string) => {
    if (!g.last || at > g.last) g.last = at;
  };
  f.sessions.forEach((row) => {
    const k = key.session(row);
    if (k == null) return;
    const g = get(k);
    g.users.add(row.user_id);
    g.viewers.add(row.user_id);
    g.seconds += row.active_seconds;
    g.visits += 1;
    seen(g, row.started_at);
  });
  f.attempts.forEach((row) => {
    const k = key.attempt(row);
    if (k == null) return;
    const g = get(k);
    g.users.add(row.user_id);
    g.attempts += 1;
    if (row.is_correct) g.correct += 1;
    seen(g, row.created_at);
  });
  const out = new Map<string, Stat>();
  for (const [k, g] of groups) {
    out.set(k, {
      students: g.users.size,
      viewers: g.viewers.size,
      seconds: g.seconds,
      avgSeconds: g.viewers.size ? g.seconds / g.viewers.size : 0,
      visits: g.visits,
      attempts: g.attempts,
      correct: g.correct,
      score: pct(g.correct, g.attempts),
      lastActive: g.last,
    });
  }
  return out;
}

/** Only the rows of one student. */
export function forStudent(f: Filtered, studentId: string): Pick<Filtered, "sessions" | "attempts"> {
  return {
    sessions: f.sessions.filter((row) => row.user_id === studentId),
    attempts: f.attempts.filter((row) => row.user_id === studentId),
  };
}

export function statsBySubject(f: Pick<Filtered, "sessions" | "attempts">) {
  return rollup(f, { session: (r) => r.subject_id, attempt: (r) => r.subject_id });
}

export function statsByTopic(f: Pick<Filtered, "sessions" | "attempts">, subjectId?: string) {
  const pick = <T extends { subject_id: string; topic_id: string }>(r: T) => (!subjectId || r.subject_id === subjectId ? r.topic_id : null);
  return rollup(f, { session: pick, attempt: pick });
}

/** Per part of one topic ("overview", "c:<concept>", "revision", "practice", "questions"). */
export function statsByPart(f: Pick<Filtered, "sessions" | "attempts">, topicId: string) {
  return rollup(f, {
    session: (r) => (r.topic_id === topicId ? partOf(r.concept_id, r.page_path) : null),
    attempt: (r) => (r.topic_id === topicId ? attemptPart(r) : null),
  });
}

/** Per student, for the rows `filter` keeps. */
export function statsByStudent(f: Pick<Filtered, "sessions" | "attempts">, filter: (row: { subject_id: string; topic_id: string }) => boolean = () => true) {
  const pick = <T extends { user_id: string; subject_id: string; topic_id: string }>(r: T) => (filter(r) ? r.user_id : null);
  return rollup(f, { session: pick, attempt: pick });
}

/** Seconds per student per part of one topic: key "<user>|<part>". */
export function secondsByStudentPart(f: Pick<Filtered, "sessions">, topicId: string): Map<string, number> {
  const out = new Map<string, number>();
  f.sessions.forEach((row) => {
    if (row.topic_id !== topicId) return;
    const k = `${row.user_id}|${partOf(row.concept_id, row.page_path)}`;
    out.set(k, (out.get(k) ?? 0) + row.active_seconds);
  });
  return out;
}

/**
 * Completion of a topic across the students who opened it: distinct MCQs answered out of the MCQs available,
 * for each of those students.
 */
export function topicCompletion(f: Pick<Filtered, "sessions" | "attempts">, topicId: string, totals: Map<string, number>, students?: Set<string>): number | null {
  const users = students ?? new Set<string>([...f.sessions.filter((r) => r.topic_id === topicId).map((r) => r.user_id), ...f.attempts.filter((r) => r.topic_id === topicId).map((r) => r.user_id)]);
  const available = totalFor(totals, topicId) * users.size;
  if (!available) return null;
  const answered = new Set(f.attempts.filter((r) => r.topic_id === topicId && users.has(r.user_id)).map((r) => `${r.user_id}|${r.question_key}`)).size;
  return pct(Math.min(answered, available), available);
}

/** Where each student stands on a topic: Not started / In progress / Needs support / On track / Strong. */
export function topicOutcomes(f: Pick<Filtered, "sessions" | "attempts">, topicId: string, totals: Map<string, number>): Map<string, Outcome> {
  const viewed = new Set(f.sessions.filter((r) => r.topic_id === topicId).map((r) => r.user_id));
  const answers = new Map<string, { attempts: number; correct: number }>();
  f.attempts.forEach((r) => {
    if (r.topic_id !== topicId) return;
    const e = answers.get(r.user_id) ?? { attempts: 0, correct: 0 };
    e.attempts += 1;
    if (r.is_correct) e.correct += 1;
    answers.set(r.user_id, e);
  });
  const out = new Map<string, Outcome>();
  for (const userId of new Set([...viewed, ...answers.keys()])) {
    const e = answers.get(userId) ?? { attempts: 0, correct: 0 };
    out.set(userId, outcome(viewed.has(userId), e.attempts, e.correct, totalFor(totals, topicId)));
  }
  return out;
}

export function isDone(result: Outcome) {
  return result === "Needs support" || result === "On track" || result === "Strong";
}
