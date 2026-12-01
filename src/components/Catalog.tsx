import { subjects } from "../data/catalog";
import { POINTS_PER_STAGE, revisedCount, useRevised } from "../progress";
import { Link, paths } from "../router";

export function Catalog() {
  const revised = useRevised();
  return (
    <main id="main" tabIndex={-1} className="page page-subject">
      <p className="eyebrow">Quick Revision</p>
      <h1>Choose a subject</h1>
      <p className="lede">Each subject keeps its own topics, demonstrations, and question bank.</p>
      <ol className="topic-grid">
        {subjects.map((subject) => {
          const total = subject.topics.reduce((sum, topic) => sum + topic.counts.total, 0);
          const stages = subject.topics.reduce((sum, topic) => sum + topic.concepts.length, 0);
          const cleared = subject.topics.reduce((sum, topic) => sum + revisedCount(topic, revised), 0);
          return (
            <li key={subject.id} className="topic-card">
              <h3>
                <Link to={paths.subject(subject.slug)} className="stretched">
                  {subject.title}
                </Link>
              </h3>
              <p className="topic-summary">{subject.lede}</p>
              <p className="muted">
                <span className="score-pill">{cleared * POINTS_PER_STAGE} pts</span> {cleared} of {stages} stages · {subject.topics.length} topics · {total} questions
              </p>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
