import type { AuthError, PostgrestError, User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import type { Profile, ProfileInput } from "./db";
import { supabase, supabaseConfigured, UNIQUE_VIOLATION } from "./supabase";

/**
 * Who is signed in, and their profile row. One store for the whole site.
 *
 * - unconfigured: the two VITE_SUPABASE_* env variables are missing.
 * - loading: checking the saved session or loading the profile.
 * - signedOut: no session.
 * - needsProfile: signed in, but there is no profiles row yet (the profile form is shown once).
 * - ready: signed in with a profile.
 * - error: the profile could not be loaded (for example, no internet).
 */
export type AuthStatus = "unconfigured" | "loading" | "signedOut" | "needsProfile" | "ready" | "error";

export type AuthState = {
  status: AuthStatus;
  user: User | null;
  profile: Profile | null;
  /** Why the last automatic profile save failed (shown on the profile form). */
  profileError: string | null;
  /** True after the student opened a password-reset link: they must choose a new password. */
  recovery: boolean;
};

let state: AuthState = {
  status: supabaseConfigured ? "loading" : "unconfigured",
  user: null,
  profile: null,
  profileError: null,
  recovery: false,
};

const listeners = new Set<() => void>();

function set(patch: Partial<AuthState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, () => state);
}

export function getAuth(): AuthState {
  return state;
}

export function onAuthChange(listener: (value: AuthState) => void) {
  return subscribe(() => listener(state));
}

/* ------------------------------------------------------------ pending profile */

/**
 * The sign-up form's profile details, kept in this browser until the profile row is saved. The row can only
 * be inserted once the student has a session, which (if email confirmation is on) is after they confirm and
 * sign in, so the details wait here.
 */
const PENDING_KEY = "qr.pendingProfile";

export function readPendingProfile(): ProfileInput | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<ProfileInput>;
    // Saved by an older version of the form, before batch was asked.
    return { ...saved, batch: saved.batch ?? "", section: saved.section ?? "" } as ProfileInput;
  } catch {
    return null;
  }
}

function writePendingProfile(value: ProfileInput | null) {
  try {
    if (value) window.localStorage.setItem(PENDING_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(PENDING_KEY);
  } catch {
    // Storage unavailable: the student fills in the profile form after signing in instead.
  }
}

/* ------------------------------------------------------------- friendly errors */

const OFFLINE = "Can't reach the server. Check your internet connection and try again.";

export function authMessage(error: AuthError | Error | null | undefined): string {
  if (!error) return "Something went wrong. Please try again.";
  const message = error.message ?? "";
  const status = "status" in error ? (error as AuthError).status : undefined;
  const code = "code" in error ? (error as AuthError).code : undefined;
  if (/fetch|network/i.test(message)) return OFFLINE;
  if (code === "user_already_exists" || /already registered|already been registered/i.test(message)) {
    return "This email is already registered, please sign in.";
  }
  if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) return "Email or password is incorrect.";
  if (code === "email_not_confirmed" || /email not confirmed/i.test(message)) {
    return "Please confirm your email first. Open the link we sent to your inbox, then sign in.";
  }
  if (code === "weak_password" || /password should be/i.test(message)) return "Please choose a stronger password (at least 8 characters).";
  if (code === "same_password") return "Your new password must be different from the old one.";
  if (code === "email_address_invalid" || /invalid.*email|email.*invalid/i.test(message)) return "Please enter a valid email address.";
  if (status === 429 || /rate limit|too many/i.test(message)) return "Too many attempts. Please wait a minute and try again.";
  return message || "Something went wrong. Please try again.";
}

function profileMessage(error: PostgrestError): string {
  if (error.code === UNIQUE_VIOLATION) return "This NIAT ID is already registered at this university.";
  if (error.code === "42501") return "Your profile couldn't be saved. Please sign out and sign in again.";
  // The tables don't exist yet: supabase-setup.sql hasn't been run in this Supabase project.
  if (error.code === "PGRST205" || error.code === "42P01") {
    return "The database isn't set up yet. Run supabase-setup.sql in the Supabase SQL Editor, then try again.";
  }
  if (/fetch|network/i.test(error.message ?? "")) return OFFLINE;
  return error.message || "Your profile couldn't be saved. Please try again.";
}

/* -------------------------------------------------------------------- profile */

let loadingFor: string | null = null;

async function fetchProfile(userId: string) {
  return supabase!.from("profiles").select("*").eq("id", userId).maybeSingle<Profile>();
}

async function insertProfile(user: User, input: ProfileInput): Promise<{ profile: Profile | null; error: string | null }> {
  const row = {
    id: user.id,
    full_name: input.full_name.trim(),
    email: (user.email ?? input.email).trim().toLowerCase(),
    roll_no: input.roll_no.trim(),
    university: input.university,
    batch: input.batch.trim(),
    section: input.section.trim() || null,
    role: "student" as const,
  };
  const { data, error } = await supabase!.from("profiles").insert(row).select("*").single<Profile>();
  if (!error) return { profile: data, error: null };
  // The row already exists (a second tab saved it first): load it instead of failing.
  if (error.code === UNIQUE_VIOLATION && /pkey/i.test(`${error.message} ${error.details ?? ""}`)) {
    const existing = await fetchProfile(user.id);
    if (existing.data) return { profile: existing.data, error: null };
  }
  return { profile: null, error: profileMessage(error) };
}

async function loadProfile(user: User) {
  if (loadingFor === user.id) return;
  loadingFor = user.id;
  try {
    set({ status: "loading", user });
    const { data, error } = await fetchProfile(user.id);
    if (error) {
      set({ status: "error", user, profile: null, profileError: profileMessage(error) });
      return;
    }
    if (data) {
      set({ status: "ready", user, profile: data, profileError: null });
      return;
    }
    // No profile yet. If this browser holds the sign-up details for this email, save them now.
    const pending = readPendingProfile();
    if (pending && user.email && pending.email.trim().toLowerCase() === user.email.toLowerCase()) {
      const saved = await insertProfile(user, pending);
      if (saved.profile) {
        writePendingProfile(null);
        set({ status: "ready", user, profile: saved.profile, profileError: null });
        return;
      }
      set({ status: "needsProfile", user, profile: null, profileError: saved.error });
      return;
    }
    set({ status: "needsProfile", user, profile: null, profileError: null });
  } finally {
    loadingFor = null;
  }
}

/* ----------------------------------------------------------------------- init */

let started = false;

/** Reads the saved session and follows sign-in / sign-out from now on. Safe to call more than once. */
export function startAuth() {
  if (started || !supabase) return;
  started = true;
  const client = supabase;

  client.auth
    .getSession()
    .then(({ data }) => {
      const user = data.session?.user ?? null;
      if (user) void loadProfile(user);
      else if (state.status === "loading") set({ status: "signedOut", user: null, profile: null });
    })
    .catch(() => set({ status: "signedOut", user: null, profile: null }));

  client.auth.onAuthStateChange((event, session) => {
    // Supabase must not be called inside this callback (it can deadlock), so the work runs on the next tick.
    window.setTimeout(() => {
      const user = session?.user ?? null;
      if (event === "PASSWORD_RECOVERY") set({ recovery: true });
      if (!user) {
        set({ status: "signedOut", user: null, profile: null, profileError: null, recovery: false });
        return;
      }
      const sameUser = state.user?.id === user.id;
      if (sameUser && (state.status === "ready" || state.status === "needsProfile")) {
        set({ user });
        return;
      }
      void loadProfile(user);
    }, 0);
  });
}

/* -------------------------------------------------------------------- actions */

export type Result = { ok: true; message?: string } | { ok: false; error: string };

export async function signIn(email: string, password: string): Promise<Result> {
  if (!supabase) return { ok: false, error: "Sign-in isn't set up yet." };
  try {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? { ok: false, error: authMessage(error) } : { ok: true };
  } catch (error) {
    return { ok: false, error: authMessage(error as Error) };
  }
}

/**
 * Creates the account. The profile details are kept first, so the profile row is saved as soon as there is
 * a session: straight away, or after the student confirms their email and signs in.
 */
export async function signUp(input: ProfileInput, password: string): Promise<Result & { needsConfirm?: boolean }> {
  if (!supabase) return { ok: false, error: "Sign-up isn't set up yet." };
  const email = input.email.trim().toLowerCase();
  writePendingProfile({ ...input, email });
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/signin`, data: { full_name: input.full_name.trim() } },
    });
    if (error) {
      writePendingProfile(null);
      return { ok: false, error: authMessage(error) };
    }
    // With email confirmation on, an existing email comes back as a user with no identities.
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      writePendingProfile(null);
      return { ok: false, error: "This email is already registered, please sign in." };
    }
    if (!data.session) return { ok: true, needsConfirm: true };
    return { ok: true };
  } catch (error) {
    writePendingProfile(null);
    return { ok: false, error: authMessage(error as Error) };
  }
}

/** Saves the profile row for the signed-in student (the one-time profile form). */
export async function saveProfile(input: ProfileInput): Promise<Result> {
  const user = state.user;
  if (!supabase || !user) return { ok: false, error: "Please sign in again." };
  try {
    const saved = await insertProfile(user, input);
    if (!saved.profile) return { ok: false, error: saved.error ?? "Your profile couldn't be saved." };
    writePendingProfile(null);
    set({ status: "ready", profile: saved.profile, profileError: null });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: authMessage(error as Error) };
  }
}

export async function retryProfile() {
  if (state.user) await loadProfile(state.user);
}

export async function sendPasswordReset(email: string): Promise<Result> {
  if (!supabase) return { ok: false, error: "Sign-in isn't set up yet." };
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return error ? { ok: false, error: authMessage(error) } : { ok: true };
  } catch (error) {
    return { ok: false, error: authMessage(error as Error) };
  }
}

export async function updatePassword(password: string): Promise<Result> {
  if (!supabase) return { ok: false, error: "Sign-in isn't set up yet." };
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, error: authMessage(error) };
    set({ recovery: false });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: authMessage(error as Error) };
  }
}

export async function signOut() {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // Even if the server can't be reached, the local session is cleared below.
  }
  set({ status: "signedOut", user: null, profile: null, profileError: null, recovery: false });
}

export function firstName(profile: Profile | null, user: User | null): string {
  const name = profile?.full_name?.trim() || (user?.user_metadata?.full_name as string | undefined)?.trim() || user?.email?.split("@")[0] || "";
  return name.split(/\s+/)[0] ?? "";
}
