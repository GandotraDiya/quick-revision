import { lastTopicPath, POINTS_PER_STAGE, revisedCount, useRevised } from "../progress";
import { Link, paths } from "../router";
import type { Subject } from "../types";

export function SubjectOverview({ subject }: { subject: Subject }) {
  const revised = useRevised();
  const totalQuestions = subject.topics.reduce((sum, topic) => sum + topic.counts.total, 0);
  const stages = subject.topics.reduce((sum, topic) => sum + topic.concepts.length, 0);
  const cleared = subject.topics.reduce((sum, topic) => sum + revisedCount(topic, revised), 0);

  return (
    <main id="main" tabIndex={-1} className="page page-subject">
      {subject.eyebrow ? <p className="eyebrow">{subject.eyebrow}</p> : null}
      <h1>{subject.title}</h1>
      <p className="lede">{subject.lede}</p>

      {subject.facts?.length ? (
        <dl className="facts">
          {subject.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
              {fact.note ? <dd className="muted">{fact.note}</dd> : null}
            </div>
          ))}
        </dl>
      ) : null}

      <div className="section-head">
        <h2>Topics</h2>
        <p className="muted">
          <span className="score-pill">{cleared * POINTS_PER_STAGE} pts</span> {cleared} of {stages} stages · {subject.topics.length} topics · {totalQuestions} questions
        </p>
      </div>

      <ol className="topic-grid">
        {subject.topics.map((topic, index) => {
          const done = revisedCount(topic, revised);
          const resume = lastTopicPath(topic.id);
          return (
            <li key={topic.id} className="topic-card">
              <p className="topic-number">Topic {String(index + 1).padStart(2, "0")}</p>
              <h3>
                <Link to={resume ?? paths.topic(topic.id)} className="stretched">
                  {topic.title}
                </Link>
              </h3>
              <p className="topic-summary">{topic.summary}</p>
              <dl className="topic-stats">
                <div>
                  <dt>Concepts</dt>
                  <dd>{topic.concepts.length}</dd>
                </div>
                <div>
                  <dt>Questions</dt>
                  <dd>{topic.counts.total}</dd>
                </div>
                <div>
                  <dt>Important</dt>
                  <dd>
                    {topic.counts.important} <span className="star">★</span>
                  </dd>
                </div>
              </dl>
              <div
                className="progress"
                role="progressbar"
                aria-label={`${topic.title} concepts revised`}
                aria-valuemin={0}
                aria-valuemax={topic.concepts.length}
                aria-valuenow={done}
              >
                <span style={{ width: `${(done / topic.concepts.length) * 100}%` }} />
              </div>
              <div className="topic-card-foot">
                <span className="muted">
                  {done * POINTS_PER_STAGE} pts · {done} of {topic.concepts.length} stages
                </span>
                <span className="topic-links">
                  <Link to={paths.questions(topic.id)} className="raised">
                    Question bank
                  </Link>
                  <span className="topic-open" aria-hidden="true">
                    {resume || done > 0 ? "Continue" : "Start"} →
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {subject.footnote ? <p className="footnote">{subject.footnote}</p> : null}
    </main>
  );
}
