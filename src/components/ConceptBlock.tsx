import { questionById } from "../data/catalog";
import { demos } from "../demos/registry";
import { revisedKey, toggleRevised, useRevised } from "../progress";
import { Link, paths } from "../router";
import type { Concept, Topic } from "../types";
import { CodeBlock } from "./CodeBlock";
import { ComparisonTable } from "./ComparisonTable";
import { QuestionCard } from "./QuestionCard";

/** One concept, on its own page: idea, demonstration, syntax, differences, memory points, its questions. */
export function ConceptBlock({ topic, concept }: { topic: Topic; concept: Concept }) {
  const revised = useRevised();
  const Demo = demos[concept.demo];
  const index = topic.concepts.findIndex((item) => item.id === concept.id);
  const done = revised.has(revisedKey(topic.id, concept.id));
  const also = concept.alsoShowQuestionIds ?? [];

  return (
    <article aria-labelledby="concept-title">
      <p className="eyebrow">
        Concept {index + 1} of {topic.concepts.length}
      </p>
      <h1 id="concept-title">{concept.title}</h1>
      <p className="lede">{concept.summary}</p>

      <div className="definition">
        <p className="definition-term">Definition · {concept.definition.term}</p>
        <p>{concept.definition.text}</p>
        {concept.definition.syntax ? <code>{concept.definition.syntax}</code> : null}
      </div>

      {Demo ? <Demo /> : null}

      <div className={concept.syntax ? "notes notes-two" : "notes"}>
        {concept.syntax ? (
          <section>
            <h2>{concept.syntaxLabel?.heading ?? "Syntax"}</h2>
            <CodeBlock code={concept.syntax} label={concept.syntaxLabel?.panel ?? "CSS"} />
          </section>
        ) : null}
        <section>
          <h2>Memory points</h2>
          <ul className="memory">
            {concept.memory.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {concept.deeper ? (
            <details className="deeper">
              <summary>More detail</summary>
              <p>{concept.deeper}</p>
            </details>
          ) : null}
        </section>
      </div>

      {concept.comparisons?.length ? (
        <section className="block">
          <h2>Key differences</h2>
          {concept.comparisons.map((comparison) => (
            <ComparisonTable key={comparison.title} comparison={comparison} />
          ))}
        </section>
      ) : null}

      {concept.questionIds.length || also.length ? (
        <section className="block">
          <div className="section-head">
            <h2>Related questions</h2>
            <Link to={paths.questions(topic.id)} className="quiet-link">
              All {topic.counts.total} in the question bank →
            </Link>
          </div>
          <div className="q-list">
            {[...concept.questionIds, ...also].map((id) => (
              <QuestionCard key={id} question={questionById[id]} />
            ))}
          </div>
          {also.map((id) => {
            const question = questionById[id];
            const home = topic.concepts.find((item) => item.id === question.conceptId);
            return home ? (
              <p key={id} className="aside-link">
                {question.code} is also revised with {home.title.toLowerCase()}.{" "}
                <Link to={paths.concept(topic.id, home.id)}>Open that concept</Link>.
              </p>
            ) : null;
          })}
        </section>
      ) : null}

      <div className="revised-bar">
        <button
          type="button"
          className={done ? "button button-done" : "button"}
          aria-pressed={done}
          onClick={() => toggleRevised(topic.id, concept.id)}
        >
          <span aria-hidden="true">{done ? "✓" : "○"}</span> {done ? "Stage cleared" : "Clear stage"}
        </button>
        <span className="muted">
          {done ? "This stage is cleared. It counts toward the subject score." : "Clear this stage once you can answer its questions without looking."}
        </span>
      </div>
    </article>
  );
}
