import { useState, type ReactNode } from "react";

export function Stepper({ labels, children }: { labels: string[]; children: (index: number) => ReactNode }) {
  const [index, setIndex] = useState(0);
  const last = labels.length - 1;
  return (
    <div className="stepper">
      <div className="stepper-stage">{children(index)}</div>
      <div className="stepper-bar">
        <button type="button" className="button" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
          Back
        </button>
        <p className="stepper-label">
          {index + 1} of {labels.length}. {labels[index]}
        </p>
        <button
          type="button"
          className="button button-primary"
          onClick={() => setIndex((value) => Math.min(last, value + 1))}
          disabled={index === last}
        >
          Next
        </button>
      </div>
    </div>
  );
}
