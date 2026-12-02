import { useEffect, useRef } from "react";

export type VarItem = { name: string; value: string; type?: string; tone?: "main" | "alt" | "look" | "ok" | "bad" };

/**
 * Variables as labelled lockers. When a value changes, the new value flies into the locker and the old
 * value fades out above it, so a reassignment is visible. Keys are by name, so lockers stay in place.
 */
export function VarBoxes({ items, label = "Variables", empty = "No variables yet." }: { items: VarItem[]; label?: string; empty?: string }) {
  // The values on screen after the last commit (safe under StrictMode double rendering).
  const committed = useRef<Record<string, string>>({});
  const before = committed.current;
  const now: Record<string, string> = {};
  for (const item of items) now[item.name] = item.value;
  useEffect(() => {
    committed.current = now;
  });

  return (
    <div className="vb" role="group" aria-label={label}>
      {items.length === 0 ? <p className="vb-empty">{empty}</p> : null}
      {items.map((item) => {
        const old = before[item.name];
        const changed = old !== undefined && old !== item.value;
        const fresh = old === undefined;
        return (
          <div key={item.name} className={item.tone ? `vb-box is-${item.tone}` : "vb-box"}>
            <span className="vb-name">{item.name}</span>
            <span className="vb-slot">
              {changed ? (
                <span key={`old-${old}-${item.value}`} className="vb-old" aria-hidden="true">
                  {old}
                </span>
              ) : null}
              <span key={`v-${item.value}`} className={changed || fresh ? "vb-val is-new" : "vb-val"}>
                {item.value}
              </span>
            </span>
            {item.type ? <span className={`vb-type is-${item.type}`}>{item.type}</span> : null}
          </div>
        );
      })}
    </div>
  );
}
