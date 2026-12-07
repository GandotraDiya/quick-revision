import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { authMessage } from "./auth";
import type { Profile, Role, University } from "./db";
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
  return error ? { ok: false, error: dbMessage(error, "person") } : { ok: true, value: (data ?? []) as Profile[] };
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
    university: input.university,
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
