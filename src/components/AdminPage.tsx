import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { subjects } from "../data/catalog";
import { applyFilters, loadAdminData, questionTotals, studentInsights, subjectTitle, type AdminData, type Filters } from "../lib/admin";
import { firstName, signOut, useAuth } from "../lib/auth";
import { isAdminRole, ROLE_LABEL } from "../lib/db";
import { refreshUniversityNames, useUniversityNames } from "../lib/universities";
import { Link, navigate, paths, useLocation } from "../router";
import { applyTheme, readTheme, type ThemeName } from "../theme";
import { dayKey, daysBetween, DEFAULT_RANGE_KEY, DateRangePicker, presetRange, rangeFromParams, writeRange, type DateRange } from "./DateRangePicker";
import { managePaths, PeoplePage, UniversitiesPage } from "./admin/Manage";
import { RosterPage } from "./admin/Roster";
import { OverviewPage } from "./admin/Overview";
import { StudentPage, StudentsPage } from "./admin/Students";
import { SubjectPage, SubjectsPage, TopicPage } from "./admin/Subjects";
import { adminHref, adminPaths, Icon, INACTIVE_DAYS, Notice, showFromSlug, Skeleton, type IconName } from "./admin/ui";

/**
 * /admin: for admins and super admins. The database rules decide what each one sees: an admin sees every
 * university's students, a super admin sees everyone too and also gets the Manage pages.
 */
export default function AdminPage() {
  const auth = useAuth();
  const allowed = isAdminRole(auth.profile?.role);
  // Students who open an admin address go straight to their courses instead of a "no access" page.
  useEffect(() => {
    if (!allowed) navigate(paths.home(), { replace: true });
  }, [allowed]);
  return allowed ? <Dashboard /> : null;
}

/* ===================================================================== pages */

/**
 * Every view has its own address under /admin, so the browser's Back button, bookmarks and new tabs work:
 *   /admin, /admin/subjects, /admin/subjects/<subject>, /admin/subjects/<subject>/<topic>,
 *   /admin/students, /admin/students/<id>
 *   /admin/universities, /admin/roster, /admin/people (super admin only)
 */
type AdminView =
  | { page: "overview" }
  | { page: "subjects" }
  | { page: "subject"; subjectId: string }
  | { page: "topic"; subjectId: string; topicId: string }
  | { page: "students" }
  | { page: "student"; studentId: string }
  | { page: "universities" }
  | { page: "roster" }
  | { page: "people" }
  | { page: "missing" };

function parseView(pathname: string): AdminView {
  const parts = pathname.split("/").filter(Boolean).slice(1).map(decodeURIComponent);
  if (parts.length === 0) return { page: "overview" };
  if (parts[0] === "subjects") {
    if (parts.length === 1) return { page: "subjects" };
    if (parts.length === 2) return { page: "subject", subjectId: parts[1] };
    if (parts.length === 3) return { page: "topic", subjectId: parts[1], topicId: parts[2] };
  }
  if (parts[0] === "students") {
    if (parts.length === 1) return { page: "students" };
    if (parts.length === 2) return { page: "student", studentId: parts[1] };
  }
  if (parts.length === 1 && parts[0] === "universities") return { page: "universities" };
  if (parts.length === 1 && parts[0] === "roster") return { page: "roster" };
  if (parts.length === 1 && parts[0] === "people") return { page: "people" };
  return { page: "missing" };
}

type Section = "overview" | "subjects" | "students" | "universities" | "roster" | "people";

const NAV: { id: Section; label: string; icon: IconName; to: () => string }[] = [
  { id: "overview", label: "Overview", icon: "home", to: adminPaths.overview },
  { id: "subjects", label: "Subjects", icon: "book", to: adminPaths.subjects },
  { id: "students", label: "Students", icon: "users", to: () => adminPaths.students() },
];

/** Super admin only. */
const MANAGE_NAV: { id: Section; label: string; icon: IconName; to: () => string }[] = [
  { id: "universities", label: "Universities", icon: "building", to: managePaths.universities },
  { id: "roster", label: "Student roster", icon: "file", to: managePaths.roster },
  { id: "people", label: "Students & admins", icon: "shield", to: () => managePaths.people() },
];

function sectionOf(view: AdminView): Section | null {
  if (view.page === "overview") return "overview";
  if (view.page === "subjects" || view.page === "subject" || view.page === "topic") return "subjects";
  if (view.page === "students" || view.page === "student") return "students";
  if (view.page === "universities" || view.page === "roster" || view.page === "people") return view.page;
  return null;
}

/** Old links used ?tab=…; send them to the matching page. */
const OLD_TABS: Record<string, string> = { topics: "/subjects", students: "/students" };

type BaseFilters = Omit<Filters, "from" | "to">;
const NO_FILTERS: BaseFilters = { university: "", batch: "", subject: "" };

function Dashboard() {
  const auth = useAuth();
  const superAdmin = auth.profile?.role === "super_admin";
  const location = useLocation();
  const [pathname, search = ""] = location.split("?");
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const view = useMemo(() => parseView(pathname), [pathname]);
  const managing = view.page === "universities" || view.page === "roster" || view.page === "people";
  const range = useMemo(() => rangeFromParams(params), [params]);
  const show = view.page === "students" ? showFromSlug(params.get("show")) : "All";

  // The dropdowns change `draft`; Apply copies it into `base`, which is what the numbers use.
  const [base, setBase] = useState<BaseFilters>(NO_FILTERS);
  const [draft, setDraft] = useState<BaseFilters>(NO_FILTERS);
  const filters = useMemo<Filters>(() => ({ ...base, from: range.from, to: range.to }), [base, range.from, range.to]);
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const tab = params.get("tab");
    if (tab && OLD_TABS[tab]) navigate(adminHref(OLD_TABS[tab], params.get("show") ? { show: params.get("show")! } : {}), { replace: true });
  }, [params]);

  // The phone menu closes when the page changes.
  useEffect(() => setMenuOpen(false), [pathname]);

  // The Manage pages are for the super admin only: anyone else who lands there (for example from a link
  // the super admin left behind when signing out) goes straight to the overview, without a notice first.
  const blocked = managing && !superAdmin;
  useEffect(() => {
    if (blocked) navigate(adminPaths.overview(), { replace: true });
  }, [blocked]);

  // Changes the super admin makes (a new university, student or admin) show up when this tab is opened
  // again, not only after a full page reload.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") setReload((value) => value + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    // The Manage pages load their own data; the progress numbers load when the admin goes back.
    if (managing) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    void refreshUniversityNames();
    loadAdminData(filters.from, filters.to)
      .then((value) => {
        if (!cancelled) setData(value);
      })
      .catch((reason: Error) => {
        if (!cancelled) setError(reason.message || "The data couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters.from, filters.to, reload, managing]);

  const filtered = useMemo(() => (data ? applyFilters(data, filters) : null), [data, filters]);
  const totals = useMemo(() => questionTotals(data?.attempts ?? []), [data]);
  const insights = useMemo(() => (filtered && view.page === "students" ? studentInsights(filtered, totals, filters.subject) : new Map()), [filtered, totals, filters.subject, view.page]);
  // "Inactive 7+ days" only makes sense when the range runs up to today and is longer than a week.
  const inactiveOk = range.to === dayKey(new Date()) && daysBetween(range.from, range.to) > INACTIVE_DAYS;
  const section = sectionOf(view);

  /** Changes the date range in place, keeping the page and its scroll position. */
  function setRange(next: DateRange) {
    const query = new URLSearchParams(search);
    writeRange(query, next);
    const y = window.scrollY;
    const text = query.toString();
    navigate(text ? `${pathname}?${text}` : pathname, { replace: true });
    window.scrollTo(0, y);
  }

  let page: ReactNode = null;
  if (blocked) {
    return null;
  } else if (managing) {
    page = view.page === "universities" ? (
      <UniversitiesPage />
    ) : view.page === "roster" ? (
      <RosterPage />
    ) : (
      <PeoplePage params={params} />
    );
  } else if (filtered) {
    switch (view.page) {
      case "overview":
        page = <OverviewPage filtered={filtered} range={range} totals={totals} subjectFilter={filters.subject} inactiveOk={inactiveOk} />;
        break;
      case "subjects":
        page = <SubjectsPage filtered={filtered} totals={totals} subjectFilter={filters.subject} />;
        break;
      case "subject":
        page = <SubjectPage key={view.subjectId} filtered={filtered} totals={totals} subjectId={view.subjectId} />;
        break;
      case "topic":
        page = <TopicPage key={view.topicId} filtered={filtered} totals={totals} subjectId={view.subjectId} topicId={view.topicId} />;
        break;
      case "students":
        page = <StudentsPage filtered={filtered} filters={filters} insights={insights} show={show} inactiveOk={inactiveOk} />;
        break;
      case "student":
        page = <StudentPage key={view.studentId} filtered={filtered} studentId={view.studentId} totals={totals} subjectFilter={filters.subject} />;
        break;
      default:
        page = (
          <Notice tone="info">
            This dashboard page doesn't exist. <Link to={adminPaths.overview()}>Go to the overview</Link>.
          </Notice>
        );
    }
  }

  return (
    <div className={menuOpen ? "adm adm-shell is-menu-open" : "adm adm-shell"}>
      <Sidebar section={section} superAdmin={superAdmin} onClose={() => setMenuOpen(false)} />
      {menuOpen ? <button type="button" className="adm-side-backdrop" aria-label="Close the menu" onClick={() => setMenuOpen(false)} /> : null}
      <div className="adm-content">
        <header className={managing ? "adm-head is-bare" : "adm-head"}>
          <div className="adm-head-top">
            <button type="button" className="adm-btn adm-btn-ghost adm-icon-btn adm-menu-btn" aria-label="Open the menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <Icon name="menu" />
            </button>
            <Link to={adminPaths.overview()} className="adm-brand adm-brand-mobile" aria-label="Admin dashboard overview">
              <Logo />
              <span className="adm-brand-name">Quick Revision</span>
            </Link>
            {managing ? null : (
            <FilterBar
              draft={draft}
              setDraft={setDraft}
              range={range}
              setRange={setRange}
              dirty={JSON.stringify(draft) !== JSON.stringify(base)}
              onApply={() => {
                setBase(draft);
                setReload((value) => value + 1);
              }}
              onReset={() => {
                setDraft(NO_FILTERS);
                setBase(NO_FILTERS);
                setRange(presetRange(DEFAULT_RANGE_KEY));
              }}
              data={data}
              loading={loading && Boolean(data)}
            />
            )}
          </div>
        </header>
        <main id="main" tabIndex={-1} className="adm-main">
          {error && !managing ? (
            <Notice tone="bad">
              <strong>The data couldn't be loaded.</strong> {error}{" "}
              <button type="button" className="adm-btn adm-btn-small" onClick={() => setReload((value) => value + 1)}>
                Try again
              </button>
            </Notice>
          ) : null}
          {managing ? (
            <div className="adm-panel">{page}</div>
          ) : (
            <div className={loading && filtered ? "adm-panel is-loading" : "adm-panel"} aria-busy={loading}>
              {filtered ? page : loading ? <Skeleton kpis={view.page === "overview" ? 5 : 4} /> : null}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* ===================================================================== chrome */

function Sidebar({ section, superAdmin, onClose }: { section: Section | null; superAdmin: boolean; onClose: () => void }) {
  return (
    <aside className="adm-side" aria-label="Dashboard">
      <div className="adm-side-top">
        <Link to={adminPaths.overview()} className="adm-brand" aria-label="Admin dashboard overview">
          <Logo />
          <span className="adm-brand-text">
            <span className="adm-brand-name">Quick Revision</span>
            <span className="adm-brand-sub">{superAdmin ? "Super admin" : "Admin"}</span>
          </span>
        </Link>
        <button type="button" className="adm-btn adm-btn-ghost adm-icon-btn adm-side-close" aria-label="Close the menu" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <nav className="adm-nav" aria-label="Dashboard pages">
        <ul>
          {NAV.map((item) => (
            <li key={item.id}>
              <Link to={item.to()} className="adm-nav-link" aria-current={section === item.id ? "page" : undefined}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        {superAdmin ? (
          <>
            <p className="adm-nav-group">Manage</p>
            <ul>
              {MANAGE_NAV.map((item) => (
                <li key={item.id}>
                  <Link to={item.to()} className="adm-nav-link" aria-current={section === item.id ? "page" : undefined}>
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </nav>
      <div className="adm-side-foot">
        <ThemeButton />
        <Link to={paths.home()} className="adm-nav-link">
          <Icon name="external" />
          <span>Go to Quick Revision</span>
        </Link>
        <Me />
      </div>
    </aside>
  );
}

function Logo() {
  return (
    <svg className="adm-logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
      <path d="M3 7.5c3.8-1.4 7.8-1.2 11.6.8v17c-3.8-1.9-7.8-2.2-11.6-.8z" fill="currentColor" />
      <path d="M29 7.5c-3.8-1.4-7.8-1.2-11.6.8v17c3.8-1.9 7.8-2.2 11.6-.8z" fill="currentColor" />
    </svg>
  );
}

function ThemeButton() {
  const [theme, setTheme] = useState<ThemeName>(() => readTheme());
  return (
    <button
      type="button"
      className="adm-nav-link"
      onClick={() => {
        const next: ThemeName = theme === "dark" ? "light" : "dark";
        applyTheme(next);
        setTheme(next);
      }}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
      <span>{theme === "dark" ? "Light theme" : "Dark theme"}</span>
    </button>
  );
}

/** The signed-in admin. Selecting it opens a small menu, above the card, with their details and Sign out. */
function Me() {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = auth.profile?.full_name ?? firstName(auth.profile, auth.user);

  useEffect(() => {
    if (!open) return;
    function onDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector<HTMLElement>(".adm-me-card")?.focus();
      }
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="adm-me" ref={ref}>
      {open ? (
        <div className="adm-me-menu" id="adm-me-menu">
          <p className="adm-me-menu-name">{name}</p>
          {auth.user?.email ? <p className="adm-me-menu-email">{auth.user.email}</p> : null}
          <p className="adm-me-menu-role">{auth.profile ? ROLE_LABEL[auth.profile.role] : "Admin"}</p>
          {auth.profile?.role === "admin" ? <p className="adm-me-menu-email">Sees all universities</p> : null}
          <button type="button" className="adm-me-menu-item is-danger" onClick={() => void signOut()}>
            <Icon name="arrowLeft" />
            Sign out
          </button>
        </div>
      ) : null}
      <button type="button" className="adm-me-card" aria-haspopup="true" aria-expanded={open} aria-controls={open ? "adm-me-menu" : undefined} onClick={() => setOpen((value) => !value)}>
        <span className="adm-avatar" aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="adm-me-text">
          <strong>{name}</strong>
          <span>{auth.user?.email}</span>
        </span>
        <span className={open ? "adm-me-chev is-open" : "adm-me-chev"} aria-hidden="true">
          <Icon name="chevronDown" />
        </span>
      </button>
    </div>
  );
}

function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function FilterBar({
  draft,
  setDraft,
  range,
  setRange,
  dirty,
  onApply,
  onReset,
  data,
  loading,
}: {
  draft: BaseFilters;
  setDraft: (update: (current: BaseFilters) => BaseFilters) => void;
  range: DateRange;
  setRange: (range: DateRange) => void;
  dirty: boolean;
  onApply: () => void;
  onReset: () => void;
  data: AdminData | null;
  loading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const update = (patch: Partial<BaseFilters>) => setDraft((current) => ({ ...current, ...patch }));

  // Universities come from the list the super admin manages (so a new one shows before anyone joins it);
  // batches come from the students who signed up, narrowed by the chosen university.
  const universityNames = useUniversityNames();
  const students = useMemo(() => (data?.profiles ?? []).filter((profile) => profile.role === "student"), [data]);
  const universities = unique([...universityNames, ...students.map((profile) => profile.university)]).filter(Boolean);
  const batches = unique(students.filter((profile) => !draft.university || profile.university === draft.university).map((profile) => profile.batch ?? "")).filter(Boolean);
  const active = [draft.university, draft.batch, draft.subject].filter(Boolean).length;

  return (
    <div className="adm-filterbar">
      <div className="adm-filterline">
        <div className="adm-field adm-date">
          <span className="adm-field-label" aria-hidden="true">
            Date Range
          </span>
          <DateRangePicker value={range} onChange={setRange} />
        </div>
        <button type="button" className="adm-btn adm-filters-toggle" aria-expanded={open} aria-controls="adm-filters" onClick={() => setOpen((value) => !value)}>
          <Icon name="filter" /> Filters{active ? ` (${active})` : ""}
        </button>
        <form
          id="adm-filters"
          className={open ? "adm-filters is-open" : "adm-filters"}
          aria-label="Filters"
          onSubmit={(event) => {
            event.preventDefault();
            onApply();
          }}
        >
          <SelectField label="University" value={draft.university} options={universities} onChange={(university) => update({ university, batch: "" })} />
          <SelectField label="Batch" value={draft.batch} options={batches} onChange={(batch) => update({ batch })} />
          <SelectField label="Subject" value={draft.subject} options={subjects.map((subject) => subject.id)} labelOf={subjectTitle} onChange={(subject) => update({ subject })} />
          <div className="adm-field adm-field-actions">
            <button type="submit" className={`adm-btn adm-btn-primary${dirty ? " is-dirty" : ""}`}>
              Apply
            </button>
            <button type="button" className="adm-btn" onClick={onReset}>
              Reset
            </button>
          </div>
        </form>
      </div>
      {loading ? (
        <span className="adm-loading-dot" role="status">
          Updating…
        </span>
      ) : null}
      {dirty ? (
        <p className="adm-pending" role="status">
          Filters changed. Select Apply to update the dashboard.
        </p>
      ) : null}
    </div>
  );
}

function SelectField({ label, value, options, onChange, labelOf = (option) => option }: { label: string; value: string; options: string[]; onChange: (value: string) => void; labelOf?: (value: string) => string }) {
  return (
    <label className="adm-field">
      <span className="adm-field-label">{label}</span>
      <select className="adm-input adm-select" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {labelOf(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

/* ================================================================ small parts */

