import { useId, type ReactNode } from "react";
import { useUnit } from "../demos/shared/unit";

/**
 * One interactive demonstration.
 * `children` is the preview (the stage). `controls` sit beside it, or below it when `wide` is set
 * or the page is narrow. `footer` spans the full width underneath, usually the live CSS.
 */
export function DemoFrame({
  title = "Demonstration",
  caption,
  controls,
  footer,
  headAction,
  wide = false,
  children,
}: {
  title?: string;
  caption?: string;
  controls?: ReactNode;
  footer?: ReactNode;
  headAction?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const promptFirst = useUnit().subject === "ai";
  return (
    <section className={wide || !controls ? "demo demo-stacked" : "demo"} aria-labelledby={titleId}>
      <header className="demo-head">
        <div>
          <p className="demo-eyebrow">Try it</p>
          <h2 id={titleId}>{title}</h2>
          {caption ? <p className="demo-caption">{caption}</p> : null}
        </div>
        {headAction}
      </header>
      {footer && promptFirst ? <div className="demo-footer is-prompt-first">{footer}</div> : null}
      <div className="demo-body">
        <div className="demo-stage">{children}</div>
        {controls ? <div className="demo-panel">{controls}</div> : null}
      </div>
      {footer && !promptFirst ? <div className="demo-footer">{footer}</div> : null}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id}>
      <span className="field-label" id={id}>
        {label}
      </span>
      {children}
    </div>
  );
}

export function Readout({ children }: { children: ReactNode }) {
  return <p className="formula">{children}</p>;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <label className="slider" htmlFor={id}>
      <span>{label}</span>
      <b>
        {value}
        {unit}
      </b>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel = false,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  hideLabel?: boolean;
}) {
  const id = useId();
  return (
    <div className="field">
      <span className={hideLabel ? "sr-only" : "field-label"} id={id}>
        {label}
      </span>
      <div className="segmented" role="group" aria-labelledby={id}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
