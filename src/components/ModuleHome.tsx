import type { Topic, TopicId } from "../types";

export function ModuleHome({ topics, onOpen }: { topics: Topic[]; onOpen: (id: TopicId) => void }) {
  return (
    <div className="module-home">
      <p className="exam-pill">CSE 1161</p>
      <h1>Introduction to Web Technologies</h1>
      <p className="lede">
        Continuous Assessment Test 2, 20 November 2026. Fifty marks, ninety minutes. Open a topic to revise the idea
        and the question that tests it in the same place.
      </p>
      <dl className="facts">
        <dt>University</dt>
        <dd>B.S. Abdur Rahman Crescent Institute of Science and Technology</dd>
        <dt>Programme</dt>
        <dd>B.Tech CSE (AI & ML) · Semester I · Batch 2026–2030</dd>
        <dt>Paper</dt>
        <dd>Part A 5 × 2 = 10 · Part B 2 × 16 = 32 (either/or) · Part C 1 × 8 = 8 (either/or)</dd>
        <dt>Time</dt>
        <dd>Friday, 20 November 2026, 02:30 PM – 04:00 PM</dd>
      </dl>
      <div className="module-grid">
        {topics.map((topic) => (
          <button key={topic.id} type="button" className="module-card" onClick={() => onOpen(topic.id)}>
            <h2>{topic.title}</h2>
            <p>{topic.summary}</p>
            <p className="topic-meta">
              {topic.counts.total} questions · {topic.counts.foundational} foundational · {topic.counts.applied}{" "}
              applied · {topic.counts.important} ★
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
