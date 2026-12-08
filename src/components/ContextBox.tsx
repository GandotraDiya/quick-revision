/** A short "Context" box above an MCQ: the term or situation the question needs, so it can be answered on its own. */
export function ContextBox({ text }: { text: string }) {
  return (
    <div className="q-context">
      <span className="q-context-label">Context</span>
      <p>{text}</p>
    </div>
  );
}
