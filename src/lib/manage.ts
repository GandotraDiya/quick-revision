import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { withUniversity } from "./admin";
import { authMessage } from "./auth";
import type { Profile, Role, University } from "./db";
import { isNiatId, normaliseNiatId } from "./niat";
import { refreshUniversityNames } from "./universities";
import { supabase, supabaseAnonKey, supabaseUrl, UNIQUE_VIOLATION } from "./supabase";

/**
 * What only a super admin does: manage universities and accounts. The database rules (supabase-setup.sql)
 * refuse all of this for anyone else, so these calls are safe to ship to every browser.
 */

export type ManageResult<T = void> = { ok: true; value: T; note?: string } | { ok: false; error: string };

const OFFLINE = "You seem to be offline. Check your connection and try again.";

function dbMessage(error: PostgrestError, what: "university" | "person"): string {
  const text = `${error.message ?? ""} ${error.details ?? ""}`;
  if (/fetch|network/i.test(error.message ?? "")) return OFFLINE;
  if (error.code === UNIQUE_VIOLATION) {
    if (what === "university") return "A university with this name already exists.";
    if (/pkey/i.test(text)) return "This account already has a profile.";
    return "This NIAT ID is already used at this university.";
  }
  if (error.code === "23503") return "This university still has students or admins. Move or delete them first.";
  if (error.code === "23514") return what === "university" ? "Enter a name between 2 and 120 characters." : "Check the details and try again.";
  if (error.code === "42501") {
    if (/super admin/i.test(text)) return error.message;
    return "Only a super admin can do this.";
  }
  if (error.code === "PGRST205" || error.code === "42P01" || error.code === "PGRST202" || error.code === "42883") {
    return "The database isn't up to date. Run supabase-setup.sql in the Supabase SQL Editor, then try again.";
  }
  return error.message || "Something went wrong. Please try again.";
}

/* -------------------------------------------------------------- universities */

export async function listUniversities(): Promise<ManageResult<University[]>> {
  const { data, error } = await supabase!.from("universities").select("*").order("name");
  return error ? { ok: false, error: dbMessage(error, "university") } : { ok: true, value: (data ?? []) as University[] };
}

export async function addUniversity(name: string): Promise<ManageResult> {
  const { error } = await supabase!.from("universities").insert({ name: name.trim() });
  if (error) return { ok: false, error: dbMessage(error, "university") };
  void refreshUniversityNames();
  return { ok: true, value: undefined };
}

/** Renaming also moves every student and admin of the university (the foreign key cascades). */
export async function renameUniversity(id: string, name: string): Promise<ManageResult> {
  const { error } = await supabase!.from("universities").update({ name: name.trim() }).eq("id", id);
  if (error) return { ok: false, error: dbMessage(error, "university") };
  void refreshUniversityNames();
  return { ok: true, value: undefined };
}

export async function deleteUniversity(id: string): Promise<ManageResult> {
  const { error } = await supabase!.from("universities").delete().eq("id", id);
  if (error) return { ok: false, error: dbMessage(error, "university") };
  void refreshUniversityNames();
  return { ok: true, value: undefined };
}

/* -------------------------------------------------------------------- people */

export async function listPeople(): Promise<ManageResult<Profile[]>> {
  const { data, error } = await supabase!.from("profiles").select("*").order("created_at", { ascending: false });
  return error ? { ok: false, error: dbMessage(error, "person") } : { ok: true, value: withUniversity((data ?? []) as Profile[]) };
}

export type PersonInput = {
  full_name: string;
  email: string;
  roll_no: string;
  university: string;
  batch: string;
  role: Role;
};

/**
 * Creates a sign-in for someone else with the public key: a second, throwaway Supabase client signs them
 * up, so the super admin's own session is never touched. Then the super admin saves their profile.
 */
export async function createPerson(input: PersonInput, password: string): Promise<ManageResult<Profile>> {
  const email = input.email.trim().toLowerCase();
  const throwaway = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "qr.manage.signup" },
  });
  let userId: string;
  let confirmed: boolean;
  try {
    const { data, error } = await throwaway.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/signin`, data: { full_name: input.full_name.trim() } },
    });
    if (error) {
      const message = authMessage(error);
      return { ok: false, error: /already registered/i.test(message) ? "This email already has an account." : message };
    }
    // With email confirmation on, an existing email comes back as a user with no identities.
    if (!data.user || (data.user.identities && data.user.identities.length === 0)) return { ok: false, error: "This email already has an account." };
    userId = data.user.id;
    confirmed = Boolean(data.session);
  } catch (error) {
    return { ok: false, error: authMessage(error as Error) };
  }

  const row = {
    id: userId,
    full_name: input.full_name.trim(),
    email,
    roll_no: input.roll_no.trim(),
    university: input.university,
    batch: input.role === "student" ? input.batch.trim() || null : null,
    role: input.role,
  };
  const { data, error } = await supabase!.from("profiles").insert(row).select("*").single<Profile>();
  if (error) {
    // Don't leave a sign-in without a profile behind.
    await supabase!.rpc("delete_account", { target: userId });
    return { ok: false, error: dbMessage(error, "person") };
  }
  return {
    ok: true,
    value: data,
    note: confirmed
      ? `${row.full_name} can sign in now with ${email} and the password you set.`
      : `We emailed ${email} a link to confirm the address. ${row.full_name} can sign in with the password you set after opening it.`,
  };
}

/** Changes a profile. The email is the sign-in address, so it can't be changed here. */
export async function updatePerson(id: string, input: Omit<PersonInput, "email">): Promise<ManageResult<Profile>> {
  const patch = {
    full_name: input.full_name.trim(),
    roll_no: input.roll_no.trim(),
    university: input.university || null,
    batch: input.role === "student" ? input.batch.trim() || null : null,
    role: input.role,
  };
  const { data, error } = await supabase!.from("profiles").update(patch).eq("id", id).select("*").single<Profile>();
  return error ? { ok: false, error: dbMessage(error, "person") } : { ok: true, value: data };
}

/** Deletes the sign-in, the profile and all of the person's activity. */
export async function deletePerson(id: string): Promise<ManageResult> {
  const { error } = await supabase!.rpc("delete_account", { target: id });
  if (error) {
    if (error.code === "42501" && /permission denied.*users/i.test(error.message)) {
      return { ok: false, error: "The database didn't allow this. Delete the user in Supabase → Authentication → Users instead." };
    }
    return { ok: false, error: dbMessage(error, "person") };
  }
  return { ok: true, value: undefined };
}

/** Sends the person the usual "choose a new password" email. */
export async function sendReset(email: string): Promise<ManageResult> {
  const { error } = await supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
  return error ? { ok: false, error: authMessage(error) } : { ok: true, value: undefined };
}

/* -------------------------------------------------------------------- roster */
// The student list students sign in from (NIAT ID login). Adding someone here creates no account: that
// happens the first time they sign in (api/student-login.ts).

export type RosterEntry = {
  id: string;
  niat_id: string;
  full_name: string;
  /** Optional. */
  university: string | null;
  college: string | null;
  section: string | null;
  batch: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type RosterInput = {
  niat_id: string;
  full_name: string;
  university: string;
  college: string;
  section: string;
  batch: string;
};

function rosterMessage(error: PostgrestError): string {
  if (error.code === UNIQUE_VIOLATION) return "This NIAT ID is already on the roster.";
  if (error.code === "23503") return "This university isn't in the list. Add it under Universities first, or leave it empty.";
  if (error.code === "23514") return "Check the NIAT ID (letters, digits and dashes) and the name.";
  return dbMessage(error, "person");
}

function rosterRow(input: RosterInput) {
  const blank = (value: string) => value.trim() || null;
  return {
    niat_id: normaliseNiatId(input.niat_id),
    full_name: input.full_name.trim().replace(/\s+/g, " "),
    university: input.university || null,
    college: blank(input.college),
    section: blank(input.section),
    batch: blank(input.batch),
  };
}

export async function listRoster(): Promise<ManageResult<RosterEntry[]>> {
  // Supabase returns at most 1000 rows per request, so a big roster is read in pages.
  const all: RosterEntry[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase!.from("roster").select("*").order("niat_id").range(from, from + 999);
    if (error) return { ok: false, error: rosterMessage(error) };
    all.push(...((data ?? []) as RosterEntry[]));
    if (!data || data.length < 1000) break;
  }
  return { ok: true, value: all };
}

export async function addRosterEntry(input: RosterInput): Promise<ManageResult> {
  const { error } = await supabase!.from("roster").insert(rosterRow(input));
  return error ? { ok: false, error: rosterMessage(error) } : { ok: true, value: undefined };
}

export async function updateRosterEntry(id: string, input: RosterInput): Promise<ManageResult> {
  const { error } = await supabase!.from("roster").update(rosterRow(input)).eq("id", id);
  return error ? { ok: false, error: rosterMessage(error) } : { ok: true, value: undefined };
}

/** Takes the student off the roster. Their account and activity (if they signed in before) are kept. */
export async function deleteRosterEntry(id: string): Promise<ManageResult> {
  const { error } = await supabase!.from("roster").delete().eq("id", id);
  return error ? { ok: false, error: rosterMessage(error) } : { ok: true, value: undefined };
}

/* ------------------------------------------------------------- CSV import */

export type ImportReport = { added: number; updated: number; unchanged: number; skipped: { line: number; niat_id: string; reason: string }[] };

/** Splits CSV text into rows of cells. Handles quoted cells ("a, b"), doubled quotes and Windows line ends. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^﻿/, "");
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim()));
}

const HEADER_ALIASES: Record<keyof RosterInput, string[]> = {
  niat_id: ["niat_id", "niat id", "niatid", "niat"],
  full_name: ["full_name", "full name", "name", "student name"],
  university: ["university"],
  college: ["college", "campus", "college/campus"],
  section: ["section"],
  batch: ["batch"],
};

/**
 * Adds new students and updates changed ones from a CSV with the columns niat_id and full_name, and
 * optionally university, college, section and batch. Says how many were added, updated or unchanged, and why any were skipped.
 */
export async function importRoster(text: string, universities: string[], existing: RosterEntry[]): Promise<ManageResult<ImportReport>> {
  const rows = parseCsv(text);
  if (rows.length < 2) return { ok: false, error: "The file has no student rows. The first row must be the column names." };
  const header = rows[0].map((value) => value.trim().toLowerCase());
  const column = Object.fromEntries(
    (Object.keys(HEADER_ALIASES) as (keyof RosterInput)[]).map((key) => [key, header.findIndex((name) => HEADER_ALIASES[key].includes(name))]),
  ) as Record<keyof RosterInput, number>;
  const missing = (["niat_id", "full_name"] as const).filter((key) => column[key] < 0);
  if (missing.length) return { ok: false, error: `The first row must name the columns. Missing: ${missing.join(", ")}.` };

  const universityByLower = new Map(universities.map((name) => [name.toLowerCase(), name]));
  const byNiat = new Map(existing.map((entry) => [entry.niat_id, entry]));
  const seen = new Set<string>();
  const report: ImportReport = { added: 0, updated: 0, unchanged: 0, skipped: [] };
  const toInsert: { line: number; row: ReturnType<typeof rosterRow> }[] = [];
  const toUpdate: { line: number; id: string; row: ReturnType<typeof rosterRow> }[] = [];

  rows.slice(1).forEach((cells, index) => {
    const line = index + 2;
    const get = (key: keyof RosterInput) => (column[key] >= 0 ? (cells[column[key]] ?? "").trim() : "");
    const niat = normaliseNiatId(get("niat_id"));
    const skip = (reason: string) => report.skipped.push({ line, niat_id: niat || "—", reason });
    if (!niat) return skip("No NIAT ID.");
    if (!isNiatId(niat)) return skip("The NIAT ID can only have letters, digits and dashes (3–40 characters).");
    if (seen.has(niat)) return skip("This NIAT ID appears more than once in the file; only the first row was used.");
    seen.add(niat);
    const name = get("full_name");
    if (!name) return skip("No full name.");
    if (name.length > 120) return skip("The full name is longer than 120 characters.");
    // University is optional; when given, it must be one of the list.
    const university = get("university") ? universityByLower.get(get("university").toLowerCase()) : "";
    if (university === undefined) return skip(`The university "${get("university")}" isn't in the list. Add it under Universities first, or leave it empty.`);
    const row = rosterRow({ niat_id: niat, full_name: name, university, college: get("college"), section: get("section"), batch: get("batch") });
    const before = byNiat.get(niat);
    if (!before) return void toInsert.push({ line, row });
    // An empty batch cell keeps the batch already saved (the column is optional).
    if (column.batch < 0 || !row.batch) row.batch = before.batch;
    const same = before.full_name === row.full_name && before.university === row.university && before.college === row.college && before.section === row.section && before.batch === row.batch;
    if (same) report.unchanged += 1;
    else toUpdate.push({ line, id: before.id, row });
  });

  // New rows go in batches; if a batch fails, its rows are tried one by one to find the reason.
  for (let i = 0; i < toInsert.length; i += 500) {
    const chunk = toInsert.slice(i, i + 500);
    const { error } = await supabase!.from("roster").insert(chunk.map((item) => item.row));
    if (!error) {
      report.added += chunk.length;
      continue;
    }
    if (/fetch|network/i.test(error.message ?? "")) return { ok: false, error: OFFLINE };
    for (const item of chunk) {
      const single = await supabase!.from("roster").insert(item.row);
      if (single.error) report.skipped.push({ line: item.line, niat_id: item.row.niat_id, reason: rosterMessage(single.error) });
      else report.added += 1;
    }
  }
  for (const item of toUpdate) {
    const { error } = await supabase!.from("roster").update(item.row).eq("id", item.id);
    if (error) report.skipped.push({ line: item.line, niat_id: item.row.niat_id, reason: rosterMessage(error) });
    else report.updated += 1;
  }
  report.skipped.sort((a, b) => a.line - b.line);
  return { ok: true, value: report };
}
