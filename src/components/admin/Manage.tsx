import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { formatNumber } from "../../lib/admin";
import { useAuth } from "../../lib/auth";
import { ROLE_LABEL, type Profile, type Role, type University } from "../../lib/db";
import { isStudentEmail } from "../../lib/niat";
import {
  addUniversity,
  createPerson,
  deletePerson,
  deleteUniversity,
  listPeople,
  listUniversities,
  renameUniversity,
  sendReset,
  updatePerson,
  type PersonInput,
} from "../../lib/manage";
import { adminHref, adminPaths, Card, Empty, Icon, Link, Notice, PageHead, plural, Skeleton, sortBy } from "./ui";

/* Super admin only: universities, and every student and admin account. */

const MIN_PASSWORD = 8;

function joined(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const managePaths = {
  universities: () => adminHref("/universities"),
  roster: () => adminHref("/roster"),
  people: (role?: "students" | "admins") => adminHref("/people", role ? { role } : {}),
};

/** Loads the universities and everyone's profiles, with a way to load them again after a change. */
function useManageData() {
  const [universities, setUniversities] = useState<University[] | null>(null);
  const [people, setPeople] = useState<Profile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    Promise.all([listUniversities(), listPeople()]).then(([u, p]) => {
      if (cancelled) return;
      if (!u.ok) setError(u.error);
      else if (!p.ok) setError(p.error);
      else {
        setUniversities(u.value);
        setPeople(p.value);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { universities, people, error, reload };
}

export function LoadError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <Notice tone="bad">
      <strong>This couldn't be loaded.</strong> {error}{" "}
      <button type="button" className="adm-btn adm-btn-small" onClick={onRetry}>
        Try again
      </button>
    </Notice>
  );
}

/** A short success or error line under a form or above a table. */
export type Flash = { tone: "ok" | "bad"; text: string } | null;

export function FlashLine({ flash, onClose }: { flash: Flash; onClose: () => void }) {
  if (!flash) return null;
  return (
    <div className={`adm-flash is-${flash.tone}`} role={flash.tone === "bad" ? "alert" : "status"}>
      <span>{flash.text}</span>
      <button type="button" className="adm-btn adm-btn-ghost adm-icon-btn adm-btn-small" aria-label="Dismiss" onClick={onClose}>
        <Icon name="close" />
      </button>
    </div>
  );
}

/* ================================================================ universities */

export function UniversitiesPage() {
  const { universities, people, error, reload } = useManageData();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<Flash>(null);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [removing, setRemoving] = useState<University | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, { students: number; admins: number }>();
    (people ?? []).forEach((person) => {
      const entry = map.get(person.university) ?? { students: 0, admins: 0 };
      if (person.role === "student") entry.students += 1;
      else entry.admins += 1;
      map.set(person.university, entry);
    });
    return map;
  }, [people]);

  async function onAdd(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (value.length < 2) {
      setFlash({ tone: "bad", text: "Enter the university's name." });
      return;
    }
    setBusy(true);
    const result = await addUniversity(value);
    setBusy(false);
    if (!result.ok) return setFlash({ tone: "bad", text: result.error });
    setName("");
    setFlash({ tone: "ok", text: `${value} was added. You can now add its students to the Student roster.` });
    reload();
  }

  async function onRename(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const before = universities?.find((u) => u.id === editing.id)?.name;
    const value = editing.name.trim();
    if (value === before) return setEditing(null);
    if (value.length < 2) return setFlash({ tone: "bad", text: "Enter the university's name." });
    setBusy(true);
    const result = await renameUniversity(editing.id, value);
    setBusy(false);
    if (!result.ok) return setFlash({ tone: "bad", text: result.error });
    setEditing(null);
    setFlash({ tone: "ok", text: `Renamed to ${value}. Its students and admins moved with it.` });
    reload();
  }

  async function onDelete(university: University) {
    setBusy(true);
    const result = await deleteUniversity(university.id);
    setBusy(false);
    setRemoving(null);
    if (!result.ok) return setFlash({ tone: "bad", text: result.error });
    setFlash({ tone: "ok", text: `${university.name} was removed.` });
    reload();
  }

  const rows = universities ? sortBy(universities, (u) => u.name.toLowerCase(), 1) : null;

  return (
    <>
      <PageHead title="Universities" sub="Every student on the roster belongs to one of these. Admins see the students of every university." />
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {!rows ? (
        error ? null : <Skeleton kpis={0} />
      ) : (
        <Card title="All universities" icon="building" subtitle={plural(rows.length, "university", "universities")} className="adm-card-lg">
          <form className="adm-inline-form" onSubmit={onAdd}>
            <label className="adm-form-field adm-grow">
              <span className="adm-field-label">New university</span>
              <input className="adm-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Malla Reddy University" maxLength={120} />
            </label>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={busy}>
              <Icon name="plus" /> Add university
            </button>
          </form>
          <FlashLine flash={flash} onClose={() => setFlash(null)} />
          {rows.length === 0 ? (
            <Empty>No universities yet. Add the first one above.</Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">University</th>
                    <th scope="col" className="num">
                      Students
                    </th>
                    <th scope="col" className="num">
                      Admins
                    </th>
                    <th scope="col">Added</th>
                    <th scope="col" className="adm-actions-col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((university) => {
                    const count = counts.get(university.name) ?? { students: 0, admins: 0 };
                    const inUse = count.students + count.admins > 0;
                    const isEditing = editing?.id === university.id;
                    return (
                      <tr key={university.id}>
                        <th scope="row">
                          {isEditing ? (
                            <form className="adm-rename" onSubmit={onRename}>
                              <label className="sr-only" htmlFor={`rename-${university.id}`}>
                                New name for {university.name}
                              </label>
                              <input
                                id={`rename-${university.id}`}
                                className="adm-input"
                                value={editing.name}
                                maxLength={120}
                                autoFocus
                                onChange={(event) => setEditing({ id: university.id, name: event.target.value })}
                                onKeyDown={(event) => event.key === "Escape" && setEditing(null)}
                              />
                              <button type="submit" className="adm-btn adm-btn-primary adm-btn-small" disabled={busy}>
                                Save
                              </button>
                              <button type="button" className="adm-btn adm-btn-small" onClick={() => setEditing(null)}>
                                Cancel
                              </button>
                            </form>
                          ) : (
                            <span className="adm-name">{university.name}</span>
                          )}
                        </th>
                        <td className="num">
                          {count.students ? (
                            <Link to={managePaths.people("students") + `&university=${encodeURIComponent(university.name)}`}>{formatNumber(count.students)}</Link>
                          ) : (
                            0
                          )}
                        </td>
                        <td className="num">{formatNumber(count.admins)}</td>
                        <td className="adm-nowrap">{joined(university.created_at)}</td>
                        <td className="adm-actions-col">
                          {isEditing ? null : (
                            <span className="adm-row-actions">
                              <button type="button" className="adm-btn adm-btn-ghost adm-btn-small" onClick={() => setEditing({ id: university.id, name: university.name })}>
                                <Icon name="edit" /> Rename
                              </button>
                              <button
                                type="button"
                                className="adm-btn adm-btn-ghost adm-btn-small is-danger"
                                disabled={inUse}
                                title={inUse ? "Move or delete its students and admins first" : undefined}
                                onClick={() => setRemoving(university)}
                              >
                                <Icon name="trash" /> Delete
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
      {removing ? (
        <Confirm
          title={`Delete ${removing.name}?`}
          action="Delete university"
          busy={busy}
          onConfirm={() => void onDelete(removing)}
          onClose={() => setRemoving(null)}
        >
          No student or admin account belongs to it. If students on the roster still use it, it can't be deleted.
        </Confirm>
      ) : null}
    </>
  );
}

/* ====================================================================== people */

type RoleTab = "all" | "students" | "admins";
const TAB_LABEL: Record<RoleTab, string> = { all: "Everyone", students: "Students", admins: "Admins" };

export function PeoplePage({ params }: { params: URLSearchParams }) {
  const auth = useAuth();
  const { universities, people, error, reload } = useManageData();
  const tab: RoleTab = params.get("role") === "students" ? "students" : params.get("role") === "admins" ? "admins" : "all";
  const [university, setUniversity] = useState(params.get("university") ?? "");
  const [search, setSearch] = useState("");
  const [flash, setFlash] = useState<Flash>(null);
  const [form, setForm] = useState<{ mode: "add" } | { mode: "edit"; person: Profile } | null>(null);
  const [removing, setRemoving] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setUniversity(params.get("university") ?? ""), [params]);

  const all = people ?? [];
  const inTab = (person: Profile) => tab === "all" || (tab === "students" ? person.role === "student" : person.role !== "student");
  const query = search.trim().toLowerCase();
  const rows = all.filter(
    (person) =>
      inTab(person) &&
      (!university || person.university === university) &&
      (!query || [person.full_name, person.email, person.roll_no].some((value) => value.toLowerCase().includes(query))),
  );
  const tabCount = (value: RoleTab) => all.filter((person) => (value === "all" ? true : value === "students" ? person.role === "student" : person.role !== "student")).length;

  async function onDelete(person: Profile) {
    setBusy(true);
    const result = await deletePerson(person.id);
    setBusy(false);
    setRemoving(null);
    if (!result.ok) return setFlash({ tone: "bad", text: result.error });
    setFlash({ tone: "ok", text: `${person.full_name}'s account and all their activity were deleted.` });
    reload();
  }

  async function onReset(person: Profile) {
    const result = await sendReset(person.email);
    setFlash(result.ok ? { tone: "ok", text: `A password reset link was emailed to ${person.email}.` } : { tone: "bad", text: result.error });
  }

  return (
    <>
      <PageHead
        title="Students & admins"
        sub="Student accounts are made when students first sign in with a NIAT ID from the Student roster. Add admins here, change details and roles, or remove an account."
        aside={
          <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ mode: "add" })} disabled={!universities?.length}>
            <Icon name="plus" /> Add admin
          </button>
        }
      />
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {universities && universities.length === 0 ? (
        <Notice tone="info">
          Add a university first: <Link to={managePaths.universities()}>Universities</Link>.
        </Notice>
      ) : null}
      {!people ? (
        error ? null : <Skeleton kpis={0} />
      ) : (
        <Card title={TAB_LABEL[tab]} icon={tab === "admins" ? "shield" : "users"} subtitle={`${formatNumber(rows.length)} of ${formatNumber(tabCount(tab))} shown`} className="adm-card-lg">
          <div className="adm-toolbar">
            <div className="adm-quick" role="group" aria-label="Show">
              {(["all", "students", "admins"] as RoleTab[]).map((value) => (
                <Link
                  key={value}
                  to={managePaths.people(value === "all" ? undefined : value)}
                  className="adm-qchip"
                  aria-current={tab === value ? "page" : undefined}
                >
                  {TAB_LABEL[value]} <span className="adm-qchip-n">{formatNumber(tabCount(value))}</span>
                </Link>
              ))}
            </div>
            <label className="adm-search">
              <Icon name="search" />
              <span className="sr-only">Search people</span>
              <input type="search" placeholder="Search name, NIAT ID or email" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <label className="adm-inline-select">
              <span className="sr-only">University</span>
              <select className="adm-input adm-select" value={university} onChange={(event) => setUniversity(event.target.value)}>
                <option value="">All universities</option>
                {(universities ?? []).map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <FlashLine flash={flash} onClose={() => setFlash(null)} />
          {rows.length === 0 ? (
            <Empty>{all.length ? "Nobody matches these filters." : "No accounts yet. Students appear here after their first sign-in."}</Empty>
          ) : (
            <div className="adm-table-wrap adm-table-tall">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Role</th>
                    <th scope="col">NIAT ID</th>
                    <th scope="col">University</th>
                    <th scope="col">Batch</th>
                    <th scope="col">Joined</th>
                    <th scope="col" className="adm-actions-col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((person) => {
                    const self = person.id === auth.user?.id;
                    return (
                      <tr key={person.id}>
                        <th scope="row">
                          {person.role === "student" ? (
                            <Link to={adminPaths.student(person.id)} className="adm-name">
                              {person.full_name}
                            </Link>
                          ) : (
                            <span className="adm-name">{person.full_name}</span>
                          )}
                          {self ? <span className="adm-you">You</span> : null}
                          <span className="adm-sub">{person.email}</span>
                        </th>
                        <td>
                          <span className={`adm-role is-${person.role}`}>{ROLE_LABEL[person.role]}</span>
                        </td>
                        <td className="adm-nowrap">{person.roll_no}</td>
                        <td>{person.university || "—"}</td>
                        <td>{person.batch || "—"}</td>
                        <td className="adm-nowrap">{joined(person.created_at)}</td>
                        <td className="adm-actions-col">
                          <span className="adm-row-actions">
                            <button type="button" className="adm-btn adm-btn-ghost adm-btn-small" onClick={() => setForm({ mode: "edit", person })} aria-label={`Edit ${person.full_name}`}>
                              <Icon name="edit" /> Edit
                            </button>
                            {isStudentEmail(person.email) ? null : (
                              <button type="button" className="adm-btn adm-btn-ghost adm-btn-small adm-icon-btn" title="Email a password reset link" aria-label={`Email ${person.full_name} a password reset link`} onClick={() => void onReset(person)}>
                                <Icon name="key" />
                              </button>
                            )}
                            <button
                              type="button"
                              className="adm-btn adm-btn-ghost adm-btn-small adm-icon-btn is-danger"
                              disabled={self}
                              title={self ? "You can't delete your own account" : "Delete account"}
                              aria-label={`Delete ${person.full_name}`}
                              onClick={() => setRemoving(person)}
                            >
                              <Icon name="trash" />
                            </button>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
      {form && universities ? (
        <PersonForm
          key={form.mode === "edit" ? form.person.id : "add"}
          person={form.mode === "edit" ? form.person : null}
          self={form.mode === "edit" && form.person.id === auth.user?.id}
          universities={universities.map((u) => u.name)}
          defaultRole="admin"
          defaultUniversity={university}
          onClose={() => setForm(null)}
          onSaved={(text) => {
            setForm(null);
            setFlash({ tone: "ok", text });
            reload();
          }}
        />
      ) : null}
      {removing ? (
        <Confirm title={`Delete ${removing.full_name}?`} action="Delete account" busy={busy} onConfirm={() => void onDelete(removing)} onClose={() => setRemoving(null)}>
          This deletes {removing.email}'s sign-in, profile and all their study time and answers. It can't be undone.
        </Confirm>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------- add / edit form */

type FormErrors = Partial<Record<keyof PersonInput | "password", string>>;

function PersonForm({
  person,
  self,
  universities,
  defaultRole,
  defaultUniversity,
  onClose,
  onSaved,
}: {
  person: Profile | null;
  self: boolean;
  universities: string[];
  defaultRole: Role;
  defaultUniversity: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const adding = !person;
  const [value, setValue] = useState<PersonInput>(() =>
    person
      ? { full_name: person.full_name, email: person.email, roll_no: person.roll_no, university: person.university, batch: person.batch ?? "", role: person.role }
      : { full_name: "", email: "", roll_no: "", university: defaultUniversity || universities[0] || "", batch: "", role: defaultRole },
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const id = useId();
  const student = value.role === "student";
  // Typing in a field clears its error.
  const change = (key: keyof FormErrors, patch: Partial<PersonInput>) => {
    setValue((current) => ({ ...current, ...patch }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };
  const set = (key: keyof PersonInput) => (event: { target: { value: string } }) => change(key, { [key]: event.target.value });

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!value.full_name.trim()) next.full_name = "Enter their full name.";
    if (adding && !EMAIL.test(value.email.trim())) next.email = "Enter a valid email address.";
    if (!value.roll_no.trim()) next.roll_no = student ? "Enter their NIAT ID." : "Enter their staff ID.";
    if (!value.university && !student) next.university = "Choose a university.";
    if (student && !/^(19|20)\d{2}$/.test(value.batch.trim())) next.batch = "Enter the batch year, e.g. 2025.";
    if (adding && password.length < MIN_PASSWORD) next.password = `Use at least ${MIN_PASSWORD} characters.`;
    return next;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setFailure(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    if (adding) {
      const result = await createPerson(value, password);
      setBusy(false);
      if (!result.ok) return setFailure(result.error);
      onSaved(`${ROLE_LABEL[value.role]} account created. ${result.note ?? ""}`.trim());
    } else {
      const result = await updatePerson(person.id, value);
      setBusy(false);
      if (!result.ok) return setFailure(result.error);
      onSaved(`${value.full_name.trim()}'s details were saved.`);
    }
  }

  const field = (key: keyof FormErrors, label: string, input: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode, hint?: string) => {
    const fieldId = `${id}-${key}`;
    const describedBy = errors[key] ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
    return (
      <div className="adm-form-field">
        <label className="adm-field-label" htmlFor={fieldId}>
          {label}
        </label>
        {input({ id: fieldId, "aria-invalid": errors[key] ? true : undefined, "aria-describedby": describedBy })}
        {errors[key] ? (
          <span className="adm-form-error" id={`${fieldId}-error`}>
            {errors[key]}
          </span>
        ) : hint ? (
          <span className="adm-form-hint" id={`${fieldId}-hint`}>
            {hint}
          </span>
        ) : null}
      </div>
    );
  };

  return (
    <Modal title={adding ? "Add an admin" : `Edit ${person.full_name}`} onClose={onClose}>
      <form className="adm-form" onSubmit={onSubmit} noValidate>
        <fieldset className="adm-seg" disabled={self}>
          <legend className="adm-field-label">Role</legend>
          {((adding ? ["admin", "super_admin"] : ["student", "admin", "super_admin"]) as Role[]).map((role) => (
            <label key={role} className={value.role === role ? "is-on" : undefined}>
              <input type="radio" name="role" value={role} checked={value.role === role} onChange={() => setValue((current) => ({ ...current, role }))} />
              {ROLE_LABEL[role]}
            </label>
          ))}
        </fieldset>
        <p className="adm-form-note">
          {self
            ? "You can't change your own role."
            : value.role === "student"
              ? "Studies on the site. Their name, NIAT ID, university and batch come from the Student roster and are refreshed each time they sign in."
              : value.role === "admin"
                ? "Sees the dashboard for every university, but can't manage universities or accounts."
                : "Sees every university and manages universities, students and admins."}
        </p>
        <div className="adm-form-grid">
          {field("full_name", "Full name", (props) => <input {...props} className="adm-input" value={value.full_name} onChange={set("full_name")} maxLength={120} autoFocus />)}
          {field(
            "email",
            "Email",
            (props) => <input {...props} className="adm-input" type="email" value={value.email} onChange={set("email")} readOnly={!adding} placeholder="name@example.com" />,
            adding ? undefined : "The sign-in email can't be changed.",
          )}
          {field("roll_no", student ? "NIAT ID" : "Staff ID", (props) => <input {...props} className="adm-input" value={value.roll_no} onChange={set("roll_no")} maxLength={40} />)}
          {field("university", "University", (props) => (
            <select {...props} className="adm-input adm-select" value={value.university} onChange={set("university")} disabled={self}>
              {student ? <option value="">No university</option> : null}
              {universities.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          ))}
          {student
            ? field("batch", "Batch", (props) => (
                <input
                  {...props}
                  className="adm-input"
                  inputMode="numeric"
                  placeholder="e.g. 2025"
                  value={value.batch}
                  maxLength={4}
                  onChange={(event) => change("batch", { batch: event.target.value.replace(/\D/g, "").slice(0, 4) })}
                />
              ))
            : null}
          {adding
            ? field(
                "password",
                "Password",
                (props) => (
                  <span className="adm-pass">
                    <input {...props} className="adm-input" type={showPassword ? "text" : "password"} value={password} onChange={(event) => {
                        setPassword(event.target.value);
                        setErrors((current) => ({ ...current, password: undefined }));
                      }} autoComplete="new-password" placeholder={`Min. ${MIN_PASSWORD} characters`} />
                    <button type="button" className="adm-pass-toggle" onClick={() => setShowPassword((on) => !on)} aria-pressed={showPassword}>
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </span>
                ),
                "Share it with them. They can change it with Forgot password.",
              )
            : null}
        </div>
        {failure ? (
          <p className="adm-flash is-bad" role="alert">
            {failure}
          </p>
        ) : null}
        <div className="adm-form-actions">
          <button type="button" className="adm-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="adm-btn adm-btn-primary" disabled={busy}>
            {busy ? "Saving…" : adding ? "Create account" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------- dialogs */

export function Modal({ title, onClose, children, small }: { title: string; onClose: () => void; children: ReactNode; small?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className={small ? "adm-modal is-small" : "adm-modal"}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        // A press on the dimmed backdrop (the dialog element itself, outside its box) closes it.
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="adm-modal-box">
        <div className="adm-modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="adm-btn adm-btn-ghost adm-icon-btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Confirm({ title, action, busy, onConfirm, onClose, children }: { title: string; action: string; busy: boolean; onConfirm: () => void; onClose: () => void; children: ReactNode }) {
  return (
    <Modal title={title} onClose={onClose} small>
      <p className="adm-form-note">{children}</p>
      <div className="adm-form-actions">
        <button type="button" className="adm-btn" onClick={onClose} autoFocus>
          Cancel
        </button>
        <button type="button" className="adm-btn adm-btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? "Deleting…" : action}
        </button>
      </div>
    </Modal>
  );
}
