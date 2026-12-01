import { useState } from "react";
import type { QuickCheckItem } from "../types";

function CheckItem({ item, number }: { item: QuickCheckItem; number: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked != null;

  return (
    <li className="check-card">
      <p className="check-prompt">
        <span className="q-code">{number}</span> {item.prompt}
      </p>
      <div className="check-options" role="group" aria-label={item.prompt}>
        {item.options.map((option, index) => {
          const correct = answered && index === item.answer;
          const wrong = answered && picked === index && index !== item.answer;
          return (
            <button
              key={option}
              type="button"
              className={correct ? "is-correct" : wrong ? "is-wrong" : undefined}
              disabled={answered}
              onClick={() => setPicked(index)}
            >
              <span className="check-letter" aria-hidden="true">
                {correct ? "✓" : wrong ? "✕" : String.fromCharCode(65 + index)}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      {answered ? (
        <div className="feedback" role="status">
          <p>
            <strong>{picked === item.answer ? "Correct." : "Not this one."}</strong> {item.explanation}
          </p>
          <button type="button" className="disclosure" onClick={() => setPicked(null)}>
            Try again
          </button>
        </div>
      ) : null}
    </li>
  );
}

export function QuickCheck({ items }: { items: QuickCheckItem[] }) {
  return (
    <section aria-labelledby="quick-check-title">
      <p className="eyebrow">Review · Optional</p>
      <h1 id="quick-check-title">Practice check</h1>
      <p className="lede">
        Practice check — not the university paper. Skip it and use the question bank whenever you want.
      </p>
      <ol className="check-list">
        {items.map((item, index) => (
          <CheckItem key={item.id} item={item} number={index + 1} />
        ))}
      </ol>
    </section>
  );
}
