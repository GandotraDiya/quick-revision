import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export type DragOption = { id: string; label: string };

export type DragSlot = {
  id: string;
  prompt?: string;
  before?: string;
  after?: string;
  answerId: string;
};

/** Options in a bank, dragged into gaps. Submit marks this exercise and shows the correct answer. */
export function DragCheck({
  options,
  slots,
  answerNote,
  onSubmit,
  onReset,
}: {
  options: DragOption[];
  slots: DragSlot[];
  answerNote?: string;
  /** Optional: told the score when the student submits. */
  onSubmit?: (correct: number, total: number) => void;
  /** Optional: told when the student presses Try again. */
  onReset?: () => void;
}) {
  const [placed, setPlaced] = useState<Record<string, string | null>>({});
  const [checked, setChecked] = useState(false);
  const [over, setOver] = useState<string | null>(null);
  const dragId = useRef<string | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const movedFar = useRef(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [ghost, setGhost] = useState<{ label: string; x: number; y: number } | null>(null);

  const optionById = new Map(options.map((option) => [option.id, option]));
  const used = new Set(Object.values(placed).filter((id): id is string => Boolean(id)));
  const bank = options.filter((option) => !used.has(option.id));
  const correctCount = slots.filter((slot) => placed[slot.id] === slot.answerId).length;

  function clearDrag() {
    dragId.current = null;
    setGhost(null);
    setOver(null);
  }

  function place(optionId: string, slotId: string | null) {
    setPlaced((current) => {
      const next = { ...current };
      for (const key of Object.keys(next)) {
        if (next[key] === optionId) next[key] = null;
      }
      if (slotId) next[slotId] = optionId;
      return next;
    });
  }

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>, optionId: string) {
    if (checked || event.button !== 0) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is not active cannot be captured. The drop still uses the pointer position.
    }
    dragId.current = optionId;
    start.current = { x: event.clientX, y: event.clientY };
    setGhost({ label: optionById.get(optionId)?.label ?? "", x: event.clientX, y: event.clientY });
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragId.current) return;
    const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y);
    if (moved > 6) movedFar.current = true;
    setGhost((current) => (current ? { ...current, x: event.clientX, y: event.clientY } : current));
    const under = document.elementFromPoint(event.clientX, event.clientY);
    setOver(under?.closest<HTMLElement>("[data-slot]")?.dataset.slot ?? null);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const optionId = dragId.current;
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const slotId = under?.closest<HTMLElement>("[data-slot]")?.dataset.slot ?? null;
    const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y);
    clearDrag();
    if (!optionId || checked) return;
    if (moved < 6 && !slotId) {
      setSelected(optionId);
      return;
    }
    place(optionId, slotId);
    setSelected(null);
  }

  function reset() {
    setPlaced({});
    setChecked(false);
    setSelected(null);
    clearDrag();
    onReset?.();
  }

  return (
    <div className="drag-check">
      <p className="drag-label">Options</p>
      <div className="drag-bank" data-bank="true">
        {bank.length ? (
          bank.map((option) => (
            <button
              key={option.id}
              type="button"
              className={selected === option.id ? "drag-chip is-selected" : "drag-chip"}
              aria-pressed={selected === option.id}
              disabled={checked}
              draggable={!checked}
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", option.id);
                event.dataTransfer.effectAllowed = "move";
              }}
              onClick={() => {
                if (checked) return;
                if (movedFar.current) {
                  movedFar.current = false;
                  return;
                }
                setSelected(option.id);
              }}
              onPointerDown={(event) => onPointerDown(event, option.id)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            >
              {option.label}
            </button>
          ))
        ) : (
          <span className="panel-note">All options are placed.</span>
        )}
      </div>

      <div className="drag-slots">
        {slots.map((slot) => {
          const placedId = placed[slot.id] ?? null;
          const placedOption = placedId ? optionById.get(placedId) : undefined;
          const right = checked && placedId === slot.answerId;
          const wrong = checked && placedId !== slot.answerId;
          const answer = optionById.get(slot.answerId);
          return (
            <div
              key={slot.id}
              className="drag-row"
              onDragOver={(event) => {
                if (checked) return;
                event.preventDefault();
                setOver(slot.id);
              }}
              onDrop={(event) => {
                if (checked) return;
                event.preventDefault();
                const optionId = event.dataTransfer.getData("text/plain");
                setOver(null);
                if (optionId) {
                  place(optionId, slot.id);
                  setSelected(null);
                }
              }}
            >
              {slot.prompt ? <p className="drag-prompt">{slot.prompt}</p> : null}
              <p
                className="drag-sentence"
                onDragOver={(event) => {
                  if (checked) return;
                  event.preventDefault();
                  setOver(slot.id);
                }}
                onDrop={(event) => {
                  if (checked) return;
                  event.preventDefault();
                  const optionId = event.dataTransfer.getData("text/plain");
                  setOver(null);
                  if (optionId) {
                    place(optionId, slot.id);
                    setSelected(null);
                  }
                }}
              >
                {slot.before ? <span>{slot.before} </span> : null}
                <span
                  aria-label={placedOption ? placedOption.label : "Drop here"}
                  className={
                    over === slot.id && !checked
                      ? "drag-slot is-over"
                      : right
                        ? "drag-slot is-correct"
                        : wrong
                          ? "drag-slot is-wrong"
                          : "drag-slot"
                  }
                  data-slot={slot.id}
                  onDragOver={(event) => {
                    if (checked) return;
                    event.preventDefault();
                    setOver(slot.id);
                  }}
                  onDrop={(event) => {
                    if (checked) return;
                    event.preventDefault();
                    const optionId = event.dataTransfer.getData("text/plain");
                    setOver(null);
                    if (optionId) {
                      place(optionId, slot.id);
                      setSelected(null);
                    }
                  }}
                  onClick={() => {
                    if (checked || !selected) return;
                    place(selected, slot.id);
                    setSelected(null);
                  }}
                >
                  {placedOption ? (
                    <button
                      type="button"
                      className="drag-chip"
                      disabled={checked}
                      draggable={!checked}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", placedOption.id);
                        event.dataTransfer.effectAllowed = "move";
                      }}
                      onPointerDown={(event) => onPointerDown(event, placedOption.id)}
                      onPointerMove={onPointerMove}
                      onPointerUp={onPointerUp}
                    >
                      {placedOption.label}
                    </button>
                  ) : (
                    <span className="drag-hint">Drop here</span>
                  )}
                </span>
                {slot.after ? <span> {slot.after}</span> : null}
              </p>
              {wrong && answer ? <p className="drag-key">Correct: {answer.label}</p> : null}
            </div>
          );
        })}
      </div>

      <div className="drag-actions">
        {checked ? (
          <>
            <p className="drag-score" role="status">
              {correctCount} of {slots.length} correct.
            </p>
            {answerNote ? <p className="drag-key">{answerNote}</p> : null}
            <button type="button" className="button" onClick={reset}>
              Try again
            </button>
          </>
        ) : (
          <button type="button" className="button button-primary" onClick={() => {
              setChecked(true);
              onSubmit?.(correctCount, slots.length);
            }}
          >
            Submit
          </button>
        )}
      </div>

      {ghost ? (
        <span className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
          {ghost.label}
        </span>
      ) : null}
    </div>
  );
}
