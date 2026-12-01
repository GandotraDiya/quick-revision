import { useEffect, useRef, useState } from "react";
import { filterHits } from "../data/search";
import { subjectById } from "../data/catalog";
import type { SearchHit, SubjectId } from "../types";

export function SearchDialog({
  subjectId,
  onClose,
  onSelect,
}: {
  subjectId?: SubjectId;
  onClose: () => void;
  onSelect: (hit: SearchHit) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hits = filterHits(query, subjectId);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => previous?.focus();
  }, []);

  useEffect(() => {
    setActive(0);
  }, [query]);

  function choose(index: number) {
    const hit = hits[index];
    if (hit) onSelect(hit);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, Math.max(hits.length - 1, 0)));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      choose(active);
    }
    if (event.key !== "Tab" || !dialogRef.current) return;
    const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button, input");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <div className="search-backdrop" onMouseDown={onClose}>
      <div
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        ref={dialogRef}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <h2 id="search-title" className="sr-only">
          Search concepts and questions
        </h2>
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search concepts, properties, definitions, questions"
          aria-label="Search concepts, properties, definitions, questions"
        />
        {query.trim() && hits.length === 0 ? <p className="search-empty">No matches.</p> : null}
        {!query.trim() ? (
          <p className="search-empty">Concepts open in their topic. Questions open in the question bank.</p>
        ) : null}
        <div role="listbox" aria-label="Search results" className="search-results">
          {hits.map((hit, index) => (
            <button
              key={hit.id}
              type="button"
              role="option"
              aria-selected={index === active}
              className={index === active ? "search-hit is-active" : "search-hit"}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(index)}
            >
              <span className="search-kind">{hit.kind}</span>
              <span className="search-title">{hit.title}</span>
              <span className="search-detail">
                {subjectId ? hit.detail : `${subjectById[hit.subjectId].title} · ${hit.detail}`}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
