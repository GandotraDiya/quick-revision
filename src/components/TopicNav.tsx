import { subjectOfTopic } from "../data/catalog";
import { revisedCount, revisedKey, useRevised } from "../progress";
import { Link, paths, type Section } from "../router";
import type { Topic } from "../types";

export function TopicNav({
  topic,
  section,
  open,
  onClose,
}: {
  topic: Topic;
  section: Section;
  open: boolean;
  onClose: () => void;
}) {
  const revised = useRevised();
  const topics = subjectOfTopic(topic.id).topics;
  const index = topics.findIndex((item) => item.id === topic.id);
  const previous = topics[index - 1];
  const next = topics[index + 1];
  const done = revisedCount(topic, revised);
  const number = (value: number) => String(value).padStart(2, "0");

  return (
    <>
      {open ? <button type="button" className="nav-backdrop" aria-label="Close contents" onClick={onClose} /> : null}
      <nav id="topic-nav" className={open ? "topic-nav is-open" : "topic-nav"} aria-label="Topic contents">
        <Link to={paths.subject(subjectOfTopic(topic.id).slug)} className="nav-back">
          ← All topics
        </Link>

        <div className="nav-topic">
          <p className="eyebrow">
            Topic {number(index + 1)} of {number(topics.length)}
          </p>
          <p className="nav-topic-title">{topic.title}</p>
          {topic.subtitle ? <p className="nav-topic-sub">{topic.subtitle}</p> : null}
          <div
            className="progress"
            role="progressbar"
            aria-label="Concepts revised"
            aria-valuemin={0}
            aria-valuemax={topic.concepts.length}
            aria-valuenow={done}
          >
            <span style={{ width: `${(done / topic.concepts.length) * 100}%` }} />
          </div>
          <p className="nav-progress">
            {done} of {topic.concepts.length} concepts revised
          </p>
        </div>

        <ul className="nav-list">
          <li>
            <Link
              to={paths.topic(topic.id)}
              className="nav-item"
              aria-current={section.kind === "overview" ? "page" : undefined}
            >
              Overview
            </Link>
          </li>
        </ul>

        <p className="nav-label">Concepts</p>
        <ol className="nav-list">
          {topic.concepts.map((concept, conceptIndex) => {
            const current = section.kind === "concept" && section.conceptId === concept.id;
            const isDone = revised.has(revisedKey(topic.id, concept.id));
            return (
              <li key={concept.id}>
                <Link
                  to={paths.concept(topic.id, concept.id)}
                  className="nav-item"
                  aria-current={current ? "page" : undefined}
                >
                  <span className={isDone ? "nav-step is-done" : "nav-step"} aria-hidden="true">
                    {isDone ? "✓" : conceptIndex + 1}
                  </span>
                  <span>{concept.title}</span>
                  {isDone ? <span className="sr-only"> (revised)</span> : null}
                </Link>
              </li>
            );
          })}
        </ol>

        <p className="nav-label">Review</p>
        <ul className="nav-list">
          <li>
            <Link
              to={paths.revision(topic.id)}
              className="nav-item"
              aria-current={section.kind === "revision" ? "page" : undefined}
            >
              Quick revision
            </Link>
          </li>
          <li>
            <Link
              to={paths.practice(topic.id)}
              className="nav-item"
              aria-current={section.kind === "practice" ? "page" : undefined}
            >
              <span>Practice check</span>
              <span className="nav-meta">Optional</span>
            </Link>
          </li>
          <li>
            <Link to={paths.questions(topic.id)} className="nav-item">
              <span>Question bank</span>
              <span className="nav-meta">{topic.counts.total} →</span>
            </Link>
          </li>
        </ul>

        <div className="nav-topics">
          {previous ? (
            <Link to={paths.topic(previous.id)} title={previous.title}>
              ← Previous topic
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={paths.topic(next.id)} title={next.title}>
              Next topic →
            </Link>
          ) : null}
        </div>
      </nav>
    </>
  );
}
