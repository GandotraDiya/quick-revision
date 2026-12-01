import { useMemo, useState } from "react";
import { questions } from "../data/questions";
import type { Topic } from "../types";

export function QuestionIndex({ topic, onJump }: { topic: Topic; onJump: (id: string) => void }) {
  const [foundational, setFoundational] = useState(true);
  const [applied, setApplied] = useState(true);
  const [importantOnly, setImportantOnly] = useState(false);
  const topicQuestions = useMemo(
    () => questions.filter((question) => question.topicId === topic.id),
    [topic.id],
  );
  const visible = topicQuestions.filter((question) => {
    if (question.classification === "F" && !foundational) return false;
    if (question.classification === "A" && !applied) return false;
    if (importantOnly && !question.important) return false;
    return true;
  });
  const badged = topicQuestions.filter((question) => question.important).length;

  function showAll() {
    setFoundational(true);
    setApplied(true);
    setImportantOnly(false);
  }

  return (
    <section className="index" id={`${topic.id}-index`} aria-labelledby={`${topic.id}-index-title`}>
      <h2 id={`${topic.id}-index-title`}>Question index</h2>
      <p className="demo-caption">
        Filters narrow this list. Choosing a question opens the card under its concept, where the answer can be
        revealed.
      </p>
      <div className="filter-row" role="group" aria-label="Question filters">
        <button type="button" className="text-button" onClick={showAll}>
          All
        </button>
        <button type="button" className="text-button" aria-pressed={foundational} onClick={() => setFoundational((value) => !value)}>
          Foundational
        </button>
        <button type="button" className="text-button" aria-pressed={applied} onClick={() => setApplied((value) => !value)}>
          Applied
        </button>
        <button type="button" className="text-button" aria-pressed={importantOnly} onClick={() => setImportantOnly((value) => !value)}>
          Important ★
        </button>
      </div>
      {importantOnly ? (
        <p className="star-note">
          The topic index marks {topic.counts.important} questions as important. This PDF badges {badged}. The others
          are Applied index lines, which do not carry the star.
        </p>
      ) : null}
      {visible.length === 0 ? (
        <p className="demo-caption">No questions match these filters.</p>
      ) : (
        visible.map((question) => (
          <button key={question.id} type="button" className="index-row" onClick={() => onJump(question.id)}>
            <span className="q-head">
              <span className="q-code">{question.code}</span>
              <span className={question.classification === "F" ? "pill pill-f" : "pill pill-a"}>
                {question.classification === "F" ? "Foundational" : "Applied"}
              </span>
              {question.important ? <span className="pill pill-star">★</span> : null}
              {question.marks != null ? <span className="muted">{question.marks} marks</span> : null}
              <span className="muted">{question.subtopic}</span>
            </span>
            <span>{question.statement.replace(/\n/g, " ")}</span>
          </button>
        ))
      )}
    </section>
  );
}
