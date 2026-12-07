import { useEffect, useState } from "react";
import { questionById, questions, subjectOfTopic } from "../data/catalog";
import { rememberTopicPath, revisedKey, useRevised } from "../progress";
import { Link, navigate, paths, type Section } from "../router";
import type { Topic } from "../types";
import { ConceptBlock } from "./ConceptBlock";
import { Pager, type PagerLink } from "./Pager";
import { QuickCheck } from "./QuickCheck";
import { TopicNav } from "./TopicNav";

function sectionPath(topic: Topic, section: Section) {
  if (section.kind === "concept") return paths.concept(topic.id, section.conceptId);
  if (section.kind === "revision") return paths.revision(topic.id);
  if (section.kind === "practice") return paths.practice(topic.id);
  return paths.topic(topic.id);
}

/** Overview → each concept → quick revision → question bank. The practice check sits off this path. */
function neighbours(topic: Topic, section: Section): { previous?: PagerLink; next?: PagerLink } {
  const topics = subjectOfTopic(topic.id).topics;
  const concepts = topic.concepts;
  const conceptLink = (index: number): PagerLink => ({
    kicker: `Concept ${index + 1} of ${concepts.length}`,
    label: concepts[index].title,
    to: paths.concept(topic.id, concepts[index].id),
  });
  const overview: PagerLink = { kicker: "Topic", label: "Overview", to: paths.topic(topic.id) };
  const revision: PagerLink = { kicker: "Review", label: "Quick revision", to: paths.revision(topic.id) };
  const bank: PagerLink = {
    kicker: "Test yourself",
    label: `Question bank · ${topic.counts.total} questions`,
    to: paths.questions(topic.id),
  };

  if (section.kind === "overview") {
    const previousTopic = topics[topics.findIndex((item) => item.id === topic.id) - 1];
    return {
      previous: previousTopic
        ? { kicker: "Previous topic", label: previousTopic.title, to: paths.topic(previousTopic.id) }
        : undefined,
      next: conceptLink(0),
    };
  }
  if (section.kind === "concept") {
    const index = concepts.findIndex((concept) => concept.id === section.conceptId);
    return {
      previous: index > 0 ? conceptLink(index - 1) : overview,
      next: index < concepts.length - 1 ? conceptLink(index + 1) : revision,
    };
  }
  if (section.kind === "revision") return { previous: conceptLink(concepts.length - 1), next: bank };
  return { previous: revision, next: bank };
}

function TopicOverview({ topic }: { topic: Topic }) {
  const revised = useRevised();
  const topics = subjectOfTopic(topic.id).topics;
  const index = topics.findIndex((item) => item.id === topic.id);
  const badged = questions.filter((question) => question.topicId === topic.id && question.important).length;
  const firstOpen = topic.concepts.find((concept) => !revised.has(revisedKey(topic.id, concept.id))) ?? topic.concepts[0];
  const started = topic.concepts.some((concept) => revised.has(revisedKey(topic.id, concept.id)));

  return (
    <>
      <p className="eyebrow">
        Topic {String(index + 1).padStart(2, "0")} of {String(topics.length).padStart(2, "0")} · Overview
      </p>
      <h1>{topic.title}</h1>
      {topic.subtitle ? <p className="topic-subtitle">{topic.subtitle}</p> : null}
      <p className="lede">{topic.summary}</p>

      <dl className="stat-row">
        <div>
          <dt>Questions</dt>
          <dd>{topic.counts.total}</dd>
        </div>
        <div>
          <dt>Foundational</dt>
          <dd>{topic.counts.foundational}</dd>
        </div>
        <div>
          <dt>Applied</dt>
          <dd>{topic.counts.applied}</dd>
        </div>
        <div>
          <dt>Important</dt>
          <dd>
            {topic.counts.important} <span className="star">★</span>
          </dd>
        </div>
      </dl>
      {badged < topic.counts.important ? (
        <p className="star-note">
          The topic index marks {topic.counts.important} questions as important. This PDF badges {badged}. The others
          are Applied index lines, which do not carry the star.
        </p>
      ) : null}

      {topic.examTip ? <ExamTip text={topic.examTip} /> : null}

      <p className="actions">
        <Link to={paths.concept(topic.id, firstOpen.id)} className="button button-primary">
          {started ? "Continue" : "Start"}: {firstOpen.title} →
        </Link>
        <Link to={paths.questions(topic.id)} className="button">
          Question bank
        </Link>
      </p>

      <section className="block">
        <h2>Concepts in this topic</h2>
        <ol className="concept-list">
          {topic.concepts.map((concept, conceptIndex) => {
            const done = revised.has(revisedKey(topic.id, concept.id));
            return (
              <li key={concept.id}>
                <Link to={paths.concept(topic.id, concept.id)} className="concept-row">
                  <span className={done ? "nav-step is-done" : "nav-step"} aria-hidden="true">
                    {done ? "✓" : conceptIndex + 1}
                  </span>
                  <span className="concept-row-text">
                    <strong>{concept.title}</strong>
                    <span>{concept.summary}</span>
                  </span>
                  <span className="concept-row-codes">
                    {concept.questionIds.map((id) => questionById[id].code).join(" · ")}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

/** One tip from the marking schemes (only topics that have one). */
function ExamTip({ text }: { text: string }) {
  return (
    <aside className="exam-tip" aria-label="Exam tip">
      <p className="exam-tip-label">Exam tip</p>
      <p>{text}</p>
    </aside>
  );
}

function QuickRevision({ topic }: { topic: Topic }) {
  const [recall, setRecall] = useState(false);
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());

  function toggleRecall() {
    setRecall((value) => !value);
    setShown(new Set());
  }

  return (
    <>
      <p className="eyebrow">Review</p>
      <h1>Quick revision</h1>
      <p className="lede">One minute. Each line opens the concept it comes from.</p>

      <div className="recall-bar">
        <button type="button" className="switch" role="switch" aria-checked={recall} onClick={toggleRecall}>
          <span className="switch-track" aria-hidden="true" />
          Recall mode
        </button>
        <span className="muted">
          {recall ? "Say each line from memory, then reveal it to check." : "Hide the lines and test your memory."}
        </span>
      </div>

      <ol className="revision-list">
        {topic.revision.map((item) => {
          const hidden = recall && !shown.has(item.label);
          return (
            <li key={item.label}>
              <span className="revision-label">{item.label}</span>
              {hidden ? (
                <button
                  type="button"
                  className="reveal"
                  onClick={() => setShown((current) => new Set(current).add(item.label))}
                >
                  Reveal
                </button>
              ) : (
                <span className="revision-text">{item.text}</span>
              )}
              <Link to={paths.concept(topic.id, item.conceptId)} className="revision-link" aria-label={`Open concept for ${item.label}`}>
                Concept →
              </Link>
            </li>
          );
        })}
      </ol>

      {topic.examTip ? <ExamTip text={topic.examTip} /> : null}

      <p className="aside-link">
        Want a quick self-test first? <Link to={paths.practice(topic.id)}>Try the optional practice check</Link>.
      </p>
    </>
  );
}

export function TopicView({
  topic,
  section,
  navOpen,
  onCloseNav,
}: {
  topic: Topic;
  section: Section;
  navOpen: boolean;
  onCloseNav: () => void;
}) {
  const { previous, next } = neighbours(topic, section);
  const here = sectionPath(topic, section);
  const concept = section.kind === "concept" ? topic.concepts.find((item) => item.id === section.conceptId) : undefined;

  useEffect(() => {
    rememberTopicPath(topic.id, here);
  }, [topic.id, here]);

  // Left and right arrows page through the topic, unless a control is using them.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const element = event.target;
      if (element instanceof HTMLElement && element.closest("input, textarea, select, button, [role='dialog'], .table-wrap, pre")) {
        return;
      }
      const target = event.key === "ArrowLeft" ? previous : next;
      if (target) navigate(target.to);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previous, next]);

  return (
    <div className="workspace">
      <TopicNav topic={topic} section={section} open={navOpen} onClose={onCloseNav} />
      <main id="main" tabIndex={-1} className="page">
        {section.kind === "overview" ? <TopicOverview topic={topic} /> : null}
        {concept ? <ConceptBlock key={concept.id} topic={topic} concept={concept} /> : null}
        {section.kind === "revision" ? <QuickRevision topic={topic} /> : null}
        {section.kind === "practice" ? <QuickCheck key={topic.id} items={topic.quickCheck} topicId={topic.id} /> : null}
        <Pager previous={previous} next={next} />
      </main>
    </div>
  );
}
