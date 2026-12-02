import { useEffect, useState, type ReactNode } from "react";

/**
 * "Try your own": a text box plus 2–3 example chips from the question bank.
 * `check` returns a friendly message when the input is not allowed (for example "2 is not a binary digit"),
 * or null when it is fine. The value is passed on only when it is valid, so the demo always shows a real example.
 */
export function TryOwn({
  label,
  value,
  onValue,
  examples = [],
  check,
  placeholder,
  inputMode,
  maxLength = 40,
  hint,
}: {
  label: string;
  value: string;
  onValue: (value: string) => void;
  examples?: { value: string; label?: string }[];
  check?: (text: string) => string | null;
  placeholder?: string;
  inputMode?: "text" | "numeric" | "decimal";
  maxLength?: number;
  hint?: ReactNode;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const problem = check ? check(text) : null;

  return (
    <div className="try">
      <label className="try-field">
        <span className="field-label">{label}</span>
        <input
          className={problem ? "try-input is-bad" : "try-input"}
          value={text}
          placeholder={placeholder}
          inputMode={inputMode}
          maxLength={maxLength}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            if (!check || check(next) == null) onValue(next);
          }}
        />
      </label>
      {problem ? (
        <p className="try-msg" role="status">
          {problem}
        </p>
      ) : hint ? (
        <p className="try-hint">{hint}</p>
      ) : null}
      {examples.length ? (
        <div className="try-chips" role="group" aria-label="Examples">
          {examples.map((example) => (
            <button
              key={example.value}
              type="button"
              className={example.value === value ? "try-chip is-on" : "try-chip"}
              aria-pressed={example.value === value}
              onClick={() => {
                setText(example.value);
                onValue(example.value);
              }}
            >
              {example.label ?? example.value}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
