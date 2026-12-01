import { questionById } from "../data/questions";
import type { Topic, TopicId } from "../types";

function codes(concept: Topic["concepts"][number]) {
  return [...concept.questionIds, ...(concept.alsoShowQuestionIds ?? [])]
    .map((id) => questionById[id].code)
    .join(" · ");
}

export function Sidebar({
  topics,
  activeTopicId,
  activeConceptId,
  open,
  onClose,
  onSelectTopic,
  onSelectConcept,
}: {
  topics: Topic[];
  activeTopicId: TopicId | null;
  activeConceptId: string | null;
  open: boolean;
  onClose: () => void;
  onSelectTopic: (id: TopicId) => void;
  onSelectConcept: (topicId: TopicId, conceptId: string) => void;
}) {
  return (
    <>
      {open ? <button type="button" className="sidebar-backdrop" aria-label="Close topics" onClick={onClose} /> : null}
      <nav className={open ? "sidebar is-open" : "sidebar"} aria-label="Topics">
        <p className="sidebar-label">Topics</p>
        {topics.map((topic) => {
          const active = topic.id === activeTopicId;
          return (
            <div key={topic.id}>
              <button
                type="button"
                className={active ? "topic-button is-active" : "topic-button"}
                aria-current={active ? "page" : undefined}
                onClick={() => onSelectTopic(topic.id)}
              >
                <strong>{topic.title}</strong>
                <span className="topic-meta">
                  {topic.counts.total} questions · {topic.counts.foundational} F · {topic.counts.applied} A ·{" "}
                  {topic.counts.important} ★
                </span>
              </button>
              {active ? (
                <div className="concept-nav">
                  {topic.concepts.map((concept) => (
                    <button
                      key={concept.id}
                      type="button"
                      className={activeConceptId === concept.id ? "concept-link is-current" : "concept-link"}
                      aria-current={activeConceptId === concept.id ? "true" : undefined}
                      onClick={() => onSelectConcept(topic.id, concept.id)}
                    >
                      <span>{concept.title}</span>
                      <span className="concept-codes">{codes(concept)}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
    </>
  );
}
