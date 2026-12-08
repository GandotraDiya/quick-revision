import { useRef, useState } from "react";
import { subjectOfTopic } from "../data/catalog";
import { practiceKey, recordAttempt, useAttempts } from "../lib/attempts";
import type { QuickCheckItem, TopicId } from "../types";
import { ContextBox } from "./ContextBox";

function CheckItem({ item, number, topicId, sharedContext = false }: { item: QuickCheckItem; number: number; topicId: TopicId; sharedContext?: boolean }) {
  const subjectId = subjectOfTopic(topicId).id;
  const questionKey = practiceKey(subjectId, topicId, item.id);
  // An answer saved in the database (on any device) locks the question with that answer.
  const saved = useAttempts().get(questionKey);
  const [picked, setPicked] = useState<number | null>(() => (saved ? indexOf(item, saved.chosen) : null));
  const [savedOnly] = useState(() => Boolean(saved) && indexOf(item, saved!.chosen) == null ? saved! : null);
  const lock = useRef(Boolean(saved));
  const answered = picked != null;

  if (savedOnly && picked == null) {
    return (
      <li className="check-card">
        {item.context && !sharedContext ? <ContextBox text={item.context} /> : null}
        <p className="check-prompt">
          <span className="q-code">{number}</span> {item.prompt}
        </p>
        <div className="feedback" role="status">
          <p>
            <strong>{savedOnly.is_correct ? "You answered this correctly." : "You answered this, but not correctly."}</strong> The answer is “
            {item.options[item.answer]}”.
          </p>
          <p>
            <strong>Why:</strong> {item.explanation}
          </p>
        </div>
      </li>
    );
  }

  return (
    <li className="check-card">
      {item.context && !sharedContext ? <ContextBox text={item.context} /> : null}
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
              onClick={() => {
                if (lock.current) return;
                lock.current = true;
                setPicked(index);
                void recordAttempt({
                  subjectId,
                  topicId,
                  conceptId: null,
                  questionKey,
                  chosen: option,
                  isCorrect: index === item.answer,
                }).then(({ existing }) => {
                  // Already answered on another device: show that saved answer instead.
                  if (existing) setPicked(indexOf(item, existing.chosen) ?? index);
                });
              }}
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
          {picked === item.answer ? (
            <p>
              <strong>Correct.</strong> {item.explanation}
            </p>
          ) : (
            <>
              <p>
                <strong>Not quite.</strong> You chose “{item.options[picked]}”, but the answer is “{item.options[item.answer]}”.
              </p>
              <p>
                <strong>Why:</strong> {item.explanation}
              </p>
            </>
          )}
        </div>
      ) : null}
    </li>
  );
}

/** Runs of neighbouring questions with the same context, so linked questions show it once. */
function groupByContext(items: QuickCheckItem[]) {
  const groups: { context: string | undefined; items: { item: QuickCheckItem; number: number }[] }[] = [];
  items.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (last && item.context && last.context === item.context) last.items.push({ item, number: index + 1 });
    else groups.push({ context: item.context, items: [{ item, number: index + 1 }] });
  });
  return groups;
}

function indexOf(item: QuickCheckItem, chosen: string): number | null {
  const index = item.options.indexOf(chosen);
  return index >= 0 ? index : null;
}

export function QuickCheck({ items, topicId }: { items: QuickCheckItem[]; topicId: TopicId }) {
  return (
    <section aria-labelledby="quick-check-title">
      <p className="eyebrow">Review · Optional</p>
      <h1 id="quick-check-title">Practice check</h1>
      <p className="lede">
        Practice check — not the university paper. Skip it and use the question bank whenever you want. Each question allows one attempt.
      </p>
      <ol className="check-list">
        {groupByContext(items).map((group) =>
          group.context && group.items.length > 1 ? (
            // Linked questions on the same situation share one context box.
            <li key={group.items[0].item.id} className="check-group">
              <ContextBox text={group.context} />
              <ol className="check-list">
                {group.items.map(({ item, number }) => (
                  <CheckItem key={item.id} item={item} number={number} topicId={topicId} sharedContext />
                ))}
              </ol>
            </li>
          ) : (
            group.items.map(({ item, number }) => <CheckItem key={item.id} item={item} number={number} topicId={topicId} />)
          ),
        )}
      </ol>
    </section>
  );
}
