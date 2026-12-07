import { useEffect, useRef, useState } from "react";
import { firstName, signOut, useAuth } from "../lib/auth";
import { isAdminRole } from "../lib/db";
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
  minimal,
  hideSearch,
}: {
  subject: Subject | null;
  topic: Topic | null;
  inQuestionBank: boolean;
  menuOpen: boolean;
  onMenu?: () => void;
  onSearch: () => void;
  /** Sign-in pages: just the brand and the theme toggle. */
  minimal?: boolean;
  /** The home page has its own search box, so the header one is hidden there. */
  hideSearch?: boolean;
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
      {minimal ? null : (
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
      )}
      <div className="header-actions">
        <button type="button" className="button" onClick={toggleTheme}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
        {subject?.examChip ? <span className="exam-chip">{subject.examChip}</span> : null}
        {minimal || hideSearch ? null : (
          <button type="button" className="search-button" onClick={onSearch}>
            Search <kbd>/</kbd>
          </button>
        )}
        {minimal ? null : <UserMenu />}
      </div>
    </header>
  );
}

/** The student's first name; opens a small menu with Sign out (and Admin, for admins only). */
function UserMenu() {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = firstName(auth.profile, auth.user);

  useEffect(() => {
    if (!open) return;
    function onDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!auth.user) return null;
  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className="user-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Account: ${name}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="user-initial" aria-hidden="true">
          {name.charAt(0).toUpperCase() || "?"}
        </span>
        <span className="user-name">{name}</span>
      </button>
      {open ? (
        <div className="user-popover">
          <p className="user-popover-name">{auth.profile?.full_name ?? name}</p>
          {auth.user.email ? <p className="user-popover-email">{auth.user.email}</p> : null}
          {isAdminRole(auth.profile?.role) ? (
            <Link to={paths.admin()} className="button button-small user-popover-item" onClick={() => setOpen(false)}>
              Admin dashboard
            </Link>
          ) : null}
          <button
            type="button"
            className="button button-small user-popover-item"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
          >
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}
