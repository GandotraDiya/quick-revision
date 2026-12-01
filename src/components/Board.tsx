export function BoardCheck({
  ready,
  checked,
  correct,
  onCheck,
  onReset,
  success,
  hint,
}: {
  ready: boolean;
  checked: boolean;
  correct: boolean;
  onCheck: () => void;
  onReset: () => void;
  success: string;
  hint: string;
}) {
  return (
    <div className="board-actions">
      {checked ? (
        <p className={correct ? "board-ok" : "board-miss"} role="status">
          {correct ? success : hint}
        </p>
      ) : null}
      <div className="stepper-bar">
        <button type="button" className="button button-primary" onClick={onCheck} disabled={!ready}>
          Check
        </button>
        <button type="button" className="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </div>
  );
}
