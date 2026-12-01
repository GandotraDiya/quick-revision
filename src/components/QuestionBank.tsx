import { useEffect, useMemo, useState } from "react";
import { questions, subjectOfTopic } from "../data/catalog";
import { lastTopicPath } from "../progress";
import { Link, paths } from "../router";
import type { Question, Topic } from "../types";
import { Pager } from "./Pager";
import { QuestionCard } from "./QuestionCard";

type Filter = "all" | "F" | "A" | "star";

const matches: Record<Filter, (question: Question) => boolean> = {
  all: () => true,
  F: (question) => question.classification === "F",
  A: (question) => question.classification === "A",
  star: (question) => question.important,
};

const labels: Record<Filter, string> = {
  all: "All",
  F: "F · Foundational",
  A: "A · Applied",
  star: "Important ★",
};

export function QuestionBank({ topic, focus }: { topic: Topic; focus: string | null }) {
  const [filter, setFilter] = useState<Filter>("all");
  const topicQuestions = useMemo(() => questions.filter((question) => question.topicId === topic.id), [topic.id]);
  const visible = topicQuestions.filter(matches[filter]);
  const badged = topicQuestions.filter(matches.star).length;
  const topics = subjectOfTopic(topic.id).topics;
  const index = topics.findIndex((item) => item.id === topic.id);
  const previous = topics[index - 1];
  const next = topics[index + 1];
  const back = lastTopicPath(topic.id) ?? paths.topic(topic.id);

  // Arriving from search with ?q=…: show every question and bring that one into view.
  useEffect(() => {
    if (!focus) return;
    setFilter("all");
    const frame = requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(focus)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [focus]);

  return (
    <main id="main" tabIndex={-1} className="page page-bank">
      <Link to={back} className="back-link">
        ← Back to revising {topic.title}
      </Link>
      <p className="eyebrow">
        Topic {String(index + 1).padStart(2, "0")} of {String(topics.length).padStart(2, "0")} · Question bank
      </p>
      <h1>{topic.title}</h1>
      <p className="lede">
        {topic.counts.total} questions. Read each one, answer it in your head or on paper, then open the model answer
        to check.
      </p>

      <div className="filter-bar">
        <div className="filters" role="group" aria-label="Filter questions">
          {(Object.keys(labels) as Filter[]).map((key) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {labels[key]}
              <span className="filter-count">{topicQuestions.filter(matches[key]).length}</span>
            </button>
          ))}
        </div>
        <p className="muted" aria-live="polite">
          Showing {visible.length} of {topicQuestions.length}
        </p>
      </div>

      {filter === "star" && badged < topic.counts.important ? (
        <p className="star-note">
          The topic index marks {topic.counts.important} questions as important. This PDF badges {badged}. The others
          are Applied index lines, which do not carry the star.
        </p>
      ) : null}

      {visible.length === 0 ? (
        <p className="empty">No questions match this filter.</p>
      ) : (
        <div className="q-list">
          {visible.map((question) => {
            const concept = topic.concepts.find((item) => item.id === question.conceptId);
            const focused = focus === question.id;
            return (
              <QuestionCard
                key={focused ? `${question.id}-focus` : question.id}
                question={question}
                highlighted={focused}
                defaultOpen={focused}
                footer={
                  concept ? (
                    <Link to={paths.concept(topic.id, concept.id)} className="quiet-link">
                      Revise: {concept.title} →
                    </Link>
                  ) : null
                }
              />
            );
          })}
        </div>
      )}

      <Pager
        previous={
          previous
            ? { kicker: "Previous topic", label: `${previous.title} · questions`, to: paths.questions(previous.id) }
            : undefined
        }
        next={next ? { kicker: "Next topic", label: next.title, to: paths.topic(next.id) } : undefined}
      />
    </main>
  );
}
