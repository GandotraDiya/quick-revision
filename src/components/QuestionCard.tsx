import { useId, useState, type ReactNode } from "react";
import type { Question } from "../types";
import { CodeBlock } from "./CodeBlock";
import { RichText } from "./RichText";

/** The statement as written. A run of underscores (____) becomes a visible blank line, and `emphasis` words are bold. */
function Statement({ text, emphasis = [] }: { text: string; emphasis?: string[] }) {
  const bold = emphasis.length ? new RegExp(`\\b(${emphasis.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "g") : null;
  return (
    <>
      {text.split(/(_{3,})/).map((piece, index) => {
        if (/^_{3,}$/.test(piece)) return <span key={index} className="q-blank" role="img" aria-label="blank" />;
        if (!bold) return piece;
        return piece.split(bold).map((part, partIndex) =>
          partIndex % 2 === 1 ? <strong key={`${index}-${partIndex}`}>{part}</strong> : part,
        );
      })}
    </>
  );
}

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
    <article id={question.id} data-topic={question.topicId} className={highlighted ? "q-card is-target" : "q-card"}>
      <div className="q-head">
        <span className="q-code">{question.code}</span>
        <span className="tag">{question.classification === "F" ? "Foundational" : "Applied"}</span>
        {question.level ? <span className="tag">{question.level}</span> : null}
        {question.important ? <span className="tag tag-star">★ Important</span> : null}
        <span className="q-sub">{question.subtopic}</span>
        {question.source ? <span className="q-source">({question.source})</span> : null}
        {question.marks != null ? (
          <span className="q-marks">
            {question.marks} {question.marks === 1 ? "mark" : "marks"}
          </span>
        ) : null}
      </div>
      <p className="q-statement">
        <Statement text={question.statement} emphasis={question.emphasis} />
      </p>
      {question.statementCode ? (
        <div className="q-statement-code">
          <CodeBlock code={question.statementCode.code} label={question.statementCode.label} />
        </div>
      ) : null}
      {question.statementTable ? (
        <div className="comparison answer-table q-statement-table">
          <div className="table-wrap" tabIndex={0} role="region" aria-label={`${question.code} table`}>
            <table>
              <thead>
                <tr>
                  {question.statementTable.headers.map((header, index) => (
                    <th key={index} scope="col">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {question.statementTable.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) =>
                      cellIndex === 0 ? (
                        <th key={cellIndex} scope="row">
                          {cell}
                        </th>
                      ) : (
                        <td key={cellIndex}>{cell}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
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
            if (part.kind === "model") {
              return (
                <div key={index} className="answer-model">
                  <p className="answer-model-text">{part.text}</p>
                  {part.count ? <p className="answer-model-count">{part.count}</p> : null}
                </div>
              );
            }
            if (part.kind === "steps") {
              return (
                <ol key={index} className="answer-steps">
                  {part.items.map((item, itemIndex) => (
                    <li key={itemIndex}>
                      <RichText text={item} keywords={question.keywords} />
                    </li>
                  ))}
                </ol>
              );
            }
            if (part.kind === "result") {
              return (
                <p key={index} className="answer-result">
                  <RichText text={part.text} keywords={question.keywords} />
                </p>
              );
            }
            if (part.kind === "scheme") {
              return (
                <div key={index} className="answer-scheme">
                  <p className="answer-scheme-label">Marking scheme</p>
                  <p>{part.text}</p>
                </div>
              );
            }
            if (part.kind === "why") {
              return (
                <div key={index} className="answer-scheme answer-why">
                  <p className="answer-scheme-label">Why</p>
                  <p>{part.text}</p>
                </div>
              );
            }
            if (part.kind === "chips") {
              return (
                <div key={index} className="answer-chips">
                  <p className="answer-scheme-label">{part.label}</p>
                  <ul>
                    {part.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              );
            }
            if (part.kind === "sample") {
              const [label, ...rest] = part.text.split(":");
              return (
                <p key={index} className="answer-sample">
                  <span>{rest.length ? label : "Sample input"}</span> {rest.length ? rest.join(":").trim() : part.text}
                </p>
              );
            }
            if (part.kind === "code") return <CodeBlock key={index} code={part.code} label={part.label ?? "CSS"} />;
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
            if (part.kind === "table") {
              return (
                <div key={index} className="comparison answer-table">
                  <div className="table-wrap" tabIndex={0} role="region" aria-label={`${question.code} table`}>
                    <table>
                      <thead>
                        <tr>
                          {part.headers.map((header, headerIndex) => (
                            <th key={headerIndex} scope="col">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {part.rows.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {row.map((cell, cellIndex) =>
                              cellIndex === 0 ? (
                                <th key={cellIndex} scope="row">
                                  {cell}
                                </th>
                              ) : (
                                <td key={cellIndex}>{cell}</td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            }
            if (part.kind === "note") {
              return (
                <p key={index} className={part.text.includes("\n") ? "answer-note is-multiline" : "answer-note"}>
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
