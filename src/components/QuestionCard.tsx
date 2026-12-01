import { useId, useState, type ReactNode } from "react";
import type { Question } from "../types";
import { CodeBlock } from "./CodeBlock";
import { RichText } from "./RichText";

export function QuestionCard({
  question,
  highlighted = false,
  defaultOpen = false,
  footer,
}: {
  question: Question;
  highlighted?: boolean;
  defaultOpen?: boolean;
  footer?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const answerId = useId();

  return (
    <article id={question.id} className={highlighted ? "q-card is-target" : "q-card"}>
      <div className="q-head">
        <span className="q-code">{question.code}</span>
        <span className="tag">{question.classification === "F" ? "Foundational" : "Applied"}</span>
        {question.level ? <span className="tag">{question.level}</span> : null}
        {question.important ? <span className="tag tag-star">★ Important</span> : null}
        <span className="q-sub">{question.subtopic}</span>
        {question.marks != null ? (
          <span className="q-marks">
            {question.marks} {question.marks === 1 ? "mark" : "marks"}
          </span>
        ) : null}
      </div>
      <p className="q-statement">{question.statement}</p>
      {question.indexOnly ? (
        <p className="notice">Index title only — full statement not in the supplied PDF.</p>
      ) : null}
      <div className="q-actions">
        <button
          type="button"
          className="disclosure"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{open ? "−" : "+"}</span> {open ? "Hide answer" : "Show answer"}
        </button>
        {footer}
      </div>
      {open ? (
        <div className="answer" id={answerId}>
          {question.answer.map((part, index) => {
            if (part.kind === "placeholder") {
              return (
                <p key={index} className="placeholder">
                  The supplied PDF does not include the full statement, the marks, or a model answer for this
                  Applied question. This note is not a university answer key.
                </p>
              );
            }
            if (part.kind === "code") return <CodeBlock key={index} code={part.code} label="CSS" />;
            if (part.kind === "bullets") {
              return (
                <ul key={index}>
                  {part.items.map((item) => (
                    <li key={item}>
                      <RichText text={item} keywords={question.keywords} />
                    </li>
                  ))}
                </ul>
              );
            }
            if (part.kind === "note") {
              return (
                <p key={index} className="answer-note">
                  <RichText text={part.text} keywords={question.keywords} />
                </p>
              );
            }
            return (
              <p key={index}>
                <RichText text={part.text} keywords={question.keywords} />
              </p>
            );
          })}
        </div>
      ) : null}
    </article>
  );
}
