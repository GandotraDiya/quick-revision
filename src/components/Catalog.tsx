import { useState } from "react";
import { subjects } from "../data/catalog";
import { POINTS_PER_STAGE, revisedCount, useRevised } from "../progress";
import { Link, paths } from "../router";
import type { SubjectId } from "../types";

/** A small mark for each subject's card (decoration only). */
export const MARK: Partial<Record<SubjectId, string>> = {
  web: "</>",
  aitools: "AI",
  programming: "{ }",
  english: "Aa",
  maths: "∑",
  aptitude: "%",
  daa: "⇅",
};

export function Catalog() {
  const revised = useRevised();
  const rows = subjects.map((subject) => {
    const questions = subject.topics.reduce((sum, topic) => sum + topic.counts.total, 0);
    const stages = subject.topics.reduce((sum, topic) => sum + topic.concepts.length, 0);
    const cleared = subject.topics.reduce((sum, topic) => sum + revisedCount(topic, revised), 0);
    return { subject, questions, stages, cleared };
  });
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = rows
    .map((row) => {
      if (!q) return { ...row, hits: [] as typeof row.subject.topics, match: true };
      const hits = row.subject.topics.filter((topic) => topic.title.toLowerCase().includes(q));
      return { ...row, hits, match: row.subject.title.toLowerCase().includes(q) || hits.length > 0 };
    })
    .filter((row) => row.match);

  return (
    <main id="main" tabIndex={-1} className="page page-subject cat-page">
      <header className="cat-hero">
        <div>
          <p className="eyebrow">Quick Revision</p>
          <h1>Choose a subject</h1>
          <p className="lede">Pick a subject to revise, or search for any topic.</p>
        </div>
        <label className="cat-search">
          <span className="sr-only">Search subjects and topics</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a subject or topic, e.g. Linked Lists" autoComplete="off" />
          {query ? (
            <button type="button" className="cat-search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              ✕
            </button>
          ) : null}
        </label>
      </header>

      {q ? (
        <p className="cat-found" role="status">
          {shown.length ? `${shown.length} ${shown.length === 1 ? "subject" : "subjects"} for “${query.trim()}”` : `No subject or topic matches “${query.trim()}”.`}
        </p>
      ) : null}
      <ol className="cat-grid">
        {shown.map(({ subject, questions, stages, cleared, hits }) => {
          const pct = stages ? Math.round((cleared / stages) * 100) : 0;
          const preview = hits.length ? hits.slice(0, 3) : subject.topics.slice(0, 3);
          const more = (hits.length || subject.topics.length) - preview.length;
          return (
            <li key={subject.id} className="cat-card" data-subject={subject.id}>
              <div className="cat-card-top">
                <span className="cat-mark" aria-hidden="true">
                  {MARK[subject.id] ?? subject.title.charAt(0)}
                </span>
                <span className="score-pill">{cleared * POINTS_PER_STAGE} pts</span>
              </div>
              <h2 className="cat-title">
                <Link to={paths.subject(subject.slug)} className="stretched">
                  {subject.title}
                </Link>
              </h2>
              <ul className="cat-topics" aria-label={hits.length ? "Matching topics" : "Some topics"}>
                {preview.map((topic) => (
                  <li key={topic.id} className={hits.length ? "is-hit" : undefined}>
                    {hits.length ? (
                      <Link to={paths.topic(topic.id)} className="raised">
                        {topic.title}
                      </Link>
                    ) : (
                      topic.title
                    )}
                  </li>
                ))}
                {more > 0 ? <li className="cat-more">+{more} more</li> : null}
              </ul>
              <div className="cat-progress" role="img" aria-label={`${cleared} of ${stages} stages cleared`}>
                <span style={{ width: `${pct}%` }} />
              </div>
              <p className="cat-meta">
                <span>
                  {cleared} of {stages} stages
                </span>
                <span aria-hidden="true">·</span>
                <span>{subject.topics.length} topics</span>
                <span aria-hidden="true">·</span>
                <span>{questions} questions</span>
                <span className="cat-go" aria-hidden="true">
                  {cleared ? "Continue" : "Start"} →
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
