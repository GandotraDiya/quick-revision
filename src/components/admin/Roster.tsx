import { useCallback, useEffect, useId, useMemo, useState, type FormEvent, type ReactElement } from "react";
import { formatNumber } from "../../lib/admin";
import {
  addRosterEntry,
  deleteRosterEntry,
  importRoster,
  listRoster,
  listUniversities,
  updateRosterEntry,
  type ImportReport,
  type RosterEntry,
  type RosterInput,
} from "../../lib/manage";
import { isNiatId, normaliseNiatId } from "../../lib/niat";
import type { University } from "../../lib/db";
import { Confirm, FlashLine, LoadError, Modal, type Flash } from "./Manage";
import { Card, Empty, Icon, PageHead, plural, Skeleton } from "./ui";

/* Super admin only: the student roster. Students on it sign in with their NIAT ID (password: the NIAT ID). */

/** Long rosters show this many rows at a time; search narrows them down. */
const PAGE_ROWS = 300;

const TEMPLATE = "niat_id,full_name,university,college,section,batch\nN26AP03A001,Priya Sharma,JOY University,Main campus,A,2026\n";

function useRosterData() {
  const [universities, setUniversities] = useState<University[] | null>(null);
  const [roster, setRoster] = useState<RosterEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    Promise.all([listUniversities(), listRoster()]).then(([u, r]) => {
      if (cancelled) return;
      if (!u.ok) setError(u.error);
      else if (!r.ok) setError(r.error);
      else {
        setUniversities(u.value);
        setRoster(r.value);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { universities, roster, error, reload };
}

export function RosterPage() {
  const { universities, roster, error, reload } = useRosterData();
  const [search, setSearch] = useState("");
  const [university, setUniversity] = useState("");
  const [limit, setLimit] = useState(PAGE_ROWS);
  const [flash, setFlash] = useState<Flash>(null);
  const [form, setForm] = useState<{ entry: RosterEntry | null } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState<RosterEntry | null>(null);
  const [busy, setBusy] = useState(false);

  const query = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      (roster ?? []).filter(
        (entry) =>
          (!university || entry.university === university) &&
          (!query || [entry.niat_id, entry.full_name, entry.college ?? "", entry.section ?? ""].some((value) => value.toLowerCase().includes(query))),
      ),
    [roster, university, query],
  );
  useEffect(() => setLimit(PAGE_ROWS), [query, university]);
  const signedIn = (roster ?? []).filter((entry) => entry.user_id).length;

  async function onDelete(entry: RosterEntry) {
    setBusy(true);
    const result = await deleteRosterEntry(entry.id);
    setBusy(false);
    setRemoving(null);
    if (!result.ok) return setFlash({ tone: "bad", text: result.error });
    setFlash({ tone: "ok", text: `${entry.full_name} (${entry.niat_id}) was taken off the roster.` });
    reload();
  }

  const names = (universities ?? []).map((u) => u.name);

  return (
    <>
      <PageHead
        title="Student roster"
        sub="Students on this list sign in with their NIAT ID, and their password is their NIAT ID. Their account is made the first time they sign in."
        aside={
          <span className="adm-row-actions">
            <button type="button" className="adm-btn" onClick={() => setUploading(true)} disabled={!universities}>
              <Icon name="file" /> Upload CSV
            </button>
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => setForm({ entry: null })} disabled={!universities}>
              <Icon name="plus" /> Add student
            </button>
          </span>
        }
      />
      {error ? <LoadError error={error} onRetry={reload} /> : null}
      {!roster ? (
        error ? null : <Skeleton kpis={0} />
      ) : (
        <Card
          title="Students"
          icon="users"
          subtitle={`${formatNumber(rows.length)} of ${formatNumber(roster.length)} shown · ${formatNumber(signedIn)} signed in at least once`}
          className="adm-card-lg"
        >
          <div className="adm-toolbar">
            <label className="adm-search">
              <Icon name="search" />
              <span className="sr-only">Search the roster</span>
              <input type="search" placeholder="Search NIAT ID, name, college or section" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <label className="adm-inline-select">
              <span className="sr-only">University</span>
              <select className="adm-input adm-select" value={university} onChange={(event) => setUniversity(event.target.value)}>
                <option value="">All universities</option>
                {names.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <FlashLine flash={flash} onClose={() => setFlash(null)} />
          {rows.length === 0 ? (
            <Empty>{roster.length ? "Nobody matches these filters." : "The roster is empty. Add students one by one or upload a CSV."}</Empty>
          ) : (
            <>
              <div className="adm-table-wrap adm-table-tall">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th scope="col">NIAT ID</th>
                      <th scope="col">Name</th>
                      <th scope="col">University</th>
                      <th scope="col">College</th>
                      <th scope="col">Section</th>
                      <th scope="col">Batch</th>
                      <th scope="col">Signed in</th>
                      <th scope="col" className="adm-actions-col">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, limit).map((entry) => (
                      <tr key={entry.id}>
                        <td className="adm-nowrap">{entry.niat_id}</td>
                        <th scope="row">
                          <span className="adm-name">{entry.full_name}</span>
                        </th>
                        <td>{entry.university || "—"}</td>
                        <td>{entry.college || "—"}</td>
                        <td>{entry.section || "—"}</td>
                        <td>{entry.batch || "—"}</td>
                        <td>{entry.user_id ? "Yes" : "Not yet"}</td>
                        <td className="adm-actions-col">
                          <span className="adm-row-actions">
                            <button type="button" className="adm-btn adm-btn-ghost adm-btn-small" onClick={() => setForm({ entry })} aria-label={`Edit ${entry.full_name}`}>
                              <Icon name="edit" /> Edit
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn-ghost adm-btn-small adm-icon-btn is-danger"
                              title="Take off the roster"
                              aria-label={`Take ${entry.full_name} off the roster`}
                              onClick={() => setRemoving(entry)}
                            >
                              <Icon name="trash" />
                            </button>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > limit ? (
                <p className="adm-form-note">
                  Showing the first {formatNumber(limit)}.{" "}
                  <button type="button" className="adm-btn adm-btn-small" onClick={() => setLimit((value) => value + PAGE_ROWS)}>
                    Show more
                  </button>
                </p>
              ) : null}
            </>
          )}
        </Card>
      )}
      {form && universities ? (
        <RosterForm
          key={form.entry?.id ?? "add"}
          entry={form.entry}
          universities={names}
          defaultUniversity={university}
          onClose={() => setForm(null)}
          onSaved={(text) => {
            setForm(null);
            setFlash({ tone: "ok", text });
            reload();
          }}
        />
      ) : null}
      {uploading && universities && roster ? (
        <UploadDialog
          universities={names}
          roster={roster}
          onClose={() => setUploading(false)}
          onImported={() => reload()}
        />
      ) : null}
      {removing ? (
        <Confirm title={`Take ${removing.full_name} off the roster?`} action="Take off roster" busy={busy} onConfirm={() => void onDelete(removing)} onClose={() => setRemoving(null)}>
          {removing.niat_id} won't be able to sign in any more.{" "}
          {removing.user_id ? "Their account and progress are kept; delete those under Students & admins if needed." : "They haven't signed in yet."}
        </Confirm>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------- add / edit */

type Errors = Partial<Record<keyof RosterInput, string>>;

function RosterForm({
  entry,
  universities,
  defaultUniversity,
  onClose,
  onSaved,
}: {
  entry: RosterEntry | null;
  universities: string[];
  defaultUniversity: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const id = useId();
  const [value, setValue] = useState<RosterInput>(() =>
    entry
      ? { niat_id: entry.niat_id, full_name: entry.full_name, university: entry.university ?? "", college: entry.college ?? "", section: entry.section ?? "", batch: entry.batch ?? "" }
      : { niat_id: "", full_name: "", university: defaultUniversity, college: "", section: "", batch: "" },
  );
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A student who has signed in keeps their NIAT ID: it is their sign-in.
  const niatLocked = Boolean(entry?.user_id);

  const set = (key: keyof RosterInput) => (event: { target: { value: string } }) => {
    setValue((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!isNiatId(normaliseNiatId(value.niat_id))) next.niat_id = "Enter the NIAT ID (letters, digits and dashes).";
    if (!value.full_name.trim()) next.full_name = "Enter their full name.";
    setErrors(next);
    setFailure(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    const result = entry ? await updateRosterEntry(entry.id, value) : await addRosterEntry(value);
    setBusy(false);
    if (!result.ok) return setFailure(result.error);
    const niat = normaliseNiatId(value.niat_id);
    onSaved(entry ? `${value.full_name.trim()}'s details were saved.` : `${value.full_name.trim()} was added. They sign in with ${niat} as both NIAT ID and password.`);
  }

  const field = (key: keyof RosterInput, label: string, input: ReactElement, hint?: string) => (
    <div className="adm-form-field">
      <label className="adm-field-label" htmlFor={`${id}-${key}`}>
        {label}
      </label>
      {input}
      {errors[key] ? <span className="adm-form-error">{errors[key]}</span> : hint ? <span className="adm-form-hint">{hint}</span> : null}
    </div>
  );

  return (
    <Modal title={entry ? `Edit ${entry.full_name}` : "Add a student"} onClose={onClose}>
      <form className="adm-form" onSubmit={onSubmit} noValidate>
        <div className="adm-form-grid">
          {field(
            "niat_id",
            "NIAT ID",
            <input id={`${id}-niat_id`} className="adm-input" value={value.niat_id} onChange={set("niat_id")} maxLength={40} readOnly={niatLocked} autoFocus={!entry} placeholder="e.g. N26AP03A001" />,
            niatLocked ? "They have signed in with it, so it can't change." : "Also their password.",
          )}
          {field("full_name", "Full name", <input id={`${id}-full_name`} className="adm-input" value={value.full_name} onChange={set("full_name")} maxLength={120} autoFocus={Boolean(entry)} />)}
          {field(
            "university",
            "University",
            <select id={`${id}-university`} className="adm-input adm-select" value={value.university} onChange={set("university")}>
              <option value="">No university</option>
              {universities.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>,
            "Optional",
          )}
          {field("college", "College / campus", <input id={`${id}-college`} className="adm-input" value={value.college} onChange={set("college")} maxLength={120} />, "Optional")}
          {field("section", "Section", <input id={`${id}-section`} className="adm-input" value={value.section} onChange={set("section")} maxLength={40} />, "Optional")}
          {field("batch", "Batch", <input id={`${id}-batch`} className="adm-input" value={value.batch} onChange={set("batch")} maxLength={20} placeholder="e.g. 2026" />, "Optional")}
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
            {busy ? "Saving…" : entry ? "Save changes" : "Add student"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* --------------------------------------------------------------- CSV upload */

function UploadDialog({ universities, roster, onClose, onImported }: { universities: string[]; roster: RosterEntry[]; onClose: () => void; onImported: () => void }) {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!file) return setFailure("Choose a CSV file first.");
    setBusy(true);
    setFailure(null);
    const result = await importRoster(await file.text(), universities, roster);
    setBusy(false);
    if (!result.ok) return setFailure(result.error);
    setReport(result.value);
    if (result.value.added || result.value.updated) onImported();
  }

  const templateHref = `data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`;

  return (
    <Modal title="Upload students from a CSV" onClose={onClose}>
      {report ? (
        <div className="adm-form">
          <p className="adm-flash is-ok" role="status">
            Added {formatNumber(report.added)}, updated {formatNumber(report.updated)}, unchanged {formatNumber(report.unchanged)}, skipped {formatNumber(report.skipped.length)}.
          </p>
          {report.skipped.length ? (
            <div className="adm-table-wrap adm-table-tall">
              <table className="adm-table">
                <caption className="sr-only">Skipped rows</caption>
                <thead>
                  <tr>
                    <th scope="col">Line</th>
                    <th scope="col">NIAT ID</th>
                    <th scope="col">Why it was skipped</th>
                  </tr>
                </thead>
                <tbody>
                  {report.skipped.map((item) => (
                    <tr key={`${item.line}-${item.niat_id}`}>
                      <td className="num">{item.line}</td>
                      <td className="adm-nowrap">{item.niat_id}</td>
                      <td>{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <div className="adm-form-actions">
            <button type="button" className="adm-btn adm-btn-primary" onClick={onClose} autoFocus>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form className="adm-form" onSubmit={onSubmit} noValidate>
          <p className="adm-form-note">
            The first row names the columns: <strong>niat_id, full_name</strong>, and optionally <strong>university, college, section, batch</strong>. A NIAT ID
            already on the roster is updated with the new details. A university, if given, must match one under Universities. <a href={templateHref} download="roster-template.csv">Download a sample file</a>.
          </p>
          <div className="adm-form-field">
            <label className="adm-field-label" htmlFor={`${id}-file`}>
              CSV file
            </label>
            <input id={`${id}-file`} className="adm-input" type="file" accept=".csv,text/csv" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
            <span className="adm-form-hint">Saving from Excel: File → Save As → CSV UTF-8. {plural(roster.length, "student is", "students are")} on the roster now.</span>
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
            <button type="submit" className="adm-btn adm-btn-primary" disabled={busy || !file}>
              {busy ? "Uploading…" : "Upload"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
