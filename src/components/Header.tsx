import { useState } from "react";
import { lastTopicPath } from "../progress";
import { Link, paths } from "../router";
import { applyTheme, readTheme, type ThemeName } from "../theme";
import type { Subject, Topic } from "../types";

export function Header({
  subject,
  topic,
  inQuestionBank,
  menuOpen,
  onMenu,
  onSearch,
}: {
  subject: Subject | null;
  topic: Topic | null;
  inQuestionBank: boolean;
  menuOpen: boolean;
  onMenu?: () => void;
  onSearch: () => void;
}) {
  const [theme, setTheme] = useState<ThemeName>(() => readTheme());
  function toggleTheme() {
    const next: ThemeName = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
  }
  return (
    <header className="header">
      {onMenu ? (
        <button type="button" className="menu-button" aria-expanded={menuOpen} aria-controls="topic-nav" onClick={onMenu} aria-label="Contents">
          <span aria-hidden="true">☰</span> <span className="menu-label">Contents</span>
        </button>
      ) : null}
      <Link to={paths.home()} className="brand">
        Quick Revision
      </Link>
      <nav className="crumbs" aria-label="Breadcrumb">
        {subject ? (
          topic || inQuestionBank ? (
            <Link to={paths.subject(subject.slug)}>{subject.title}</Link>
          ) : (
            <span aria-current="page">{subject.title}</span>
          )
        ) : (
          <span aria-current="page">Subjects</span>
        )}
        {topic ? (
          <>
            <span aria-hidden="true">/</span>
            {inQuestionBank ? (
              <Link to={lastTopicPath(topic.id) ?? paths.topic(topic.id)}>{topic.title}</Link>
            ) : (
              <span aria-current="page">{topic.title}</span>
            )}
          </>
        ) : null}
        {inQuestionBank ? (
          <>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Question bank</span>
          </>
        ) : null}
      </nav>
      <div className="header-actions">
        <button type="button" className="button" onClick={toggleTheme}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
        {subject?.examChip ? <span className="exam-chip">{subject.examChip}</span> : null}
        <button type="button" className="search-button" onClick={onSearch}>
          Search <kbd>/</kbd>
        </button>
      </div>
    </header>
  );
}
