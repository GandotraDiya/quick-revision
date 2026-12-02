import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Step-by-step state for any process (a conversion, a trace, a method).
 * `count` is the number of steps; `index` runs from 0 (first step) to count − 1 (last step).
 * Starts on the last step by default so the finished result shows on load; pass start = 0 to begin at the start.
 */
export function useStepPlayer(count: number, start: "first" | "last" = "last", every = 900) {
  const last = Math.max(0, count - 1);
  const [index, setIndex] = useState(start === "last" ? last : 0);
  const [playing, setPlaying] = useState(false);
  const [moved, setMoved] = useState(false);
  const at = Math.min(index, last);
  const timer = useRef<number | null>(null);

  // A different process (new input) restarts at the chosen end.
  const sig = useRef(count);
  useEffect(() => {
    if (sig.current !== count) {
      sig.current = count;
      setIndex(start === "last" ? last : 0);
      setPlaying(false);
    }
  }, [count, last, start]);

  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      setPlaying(false);
      return;
    }
    timer.current = window.setTimeout(() => setIndex((value) => Math.min(last, value + 1)), every);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [playing, at, last, every]);

  return {
    index: at,
    count,
    last,
    playing,
    /** True once the student has used any control. */
    moved,
    atEnd: at >= last,
    go: (i: number) => {
      setMoved(true);
      setPlaying(false);
      setIndex(Math.max(0, Math.min(last, i)));
    },
    next: () => {
      setMoved(true);
      setPlaying(false);
      setIndex((value) => Math.min(last, value + 1));
    },
    prev: () => {
      setMoved(true);
      setPlaying(false);
      setIndex((value) => Math.max(0, value - 1));
    },
    play: () => {
      setMoved(true);
      if (at >= last) setIndex(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    reset: () => {
      setMoved(true);
      setPlaying(false);
      setIndex(0);
    },
  };
}

export type StepState = ReturnType<typeof useStepPlayer>;

/**
 * Step ◀ ▶, Play all and Reset, a progress-dots bar ("Step 2 of 6") and a one-line caption.
 * Nothing is ever disabled: ◀ on the first step and ▶ on the last simply do nothing visible.
 */
export function StepPlayer({ steps, caption, label = "Steps" }: { steps: StepState; caption?: ReactNode; label?: string }) {
  return (
    <div className="sp" role="group" aria-label={label}>
      <div className="sp-bar">
        <button type="button" className="sp-btn" aria-label="Previous step" onClick={steps.prev}>
          ◀
        </button>
        <button type="button" className="sp-btn" aria-label="Next step" onClick={steps.next}>
          ▶
        </button>
        <button type="button" className="sp-btn sp-play" onClick={steps.playing ? steps.pause : steps.play}>
          {steps.playing ? "❚❚ Pause" : steps.atEnd ? "↻ Play all" : "▶ Play all"}
        </button>
        <button type="button" className="sp-btn" onClick={steps.reset}>
          Reset
        </button>
      </div>
      <div className="sp-dots" aria-label={`Step ${steps.index + 1} of ${steps.count}`}>
        {Array.from({ length: Math.min(steps.count, 24) }, (_, i) => (
          <button
            key={i}
            type="button"
            className={i === steps.index ? "sp-dot is-on" : i < steps.index ? "sp-dot is-done" : "sp-dot"}
            aria-label={`Go to step ${i + 1}`}
            aria-current={i === steps.index ? "step" : undefined}
            onClick={() => steps.go(i)}
          />
        ))}
        <span className="sp-count">
          Step {steps.index + 1} of {steps.count}
        </span>
      </div>
      {caption ? (
        <p key={steps.index} className="sp-caption" aria-live="polite">
          {caption}
        </p>
      ) : null}
    </div>
  );
}

/** Restarts a CSS animation: changing the key replays it. */
export function useReplay() {
  const [n, setN] = useState(0);
  return { key: n, replay: () => setN((value) => value + 1) };
}

export function ReplayButton({ onClick, label = "↻ Replay" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className="sp-btn sp-replay" onClick={onClick}>
      {label}
    </button>
  );
}
