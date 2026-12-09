import type { AuthError, PostgrestError, User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import type { Profile } from "./db";
import { isNiatId, normaliseNiatId, studentEmail } from "./niat";
import { supabase, supabaseConfigured, UNIQUE_VIOLATION } from "./supabase";

/**
 * Who is signed in, and their profile row. One store for the whole site.
 *
 * - unconfigured: the two VITE_SUPABASE_* env variables are missing.
 * - loading: checking the saved session or loading the profile.
 * - signedOut: no session.
 * - needsProfile: signed in, but there is no profiles row (an account that isn't on the roster).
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
    // No profile: an account made outside the roster (students no longer fill in a profile themselves).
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

export const NIAT_NOT_REGISTERED = "This NIAT ID is not registered. Please contact your coordinator.";

/**
 * Student sign-in with a NIAT ID. The server function checks the roster and, the first time, creates the
 * student's sign-in and profile; then the browser signs in with the student email and the typed password.
 */
export async function studentSignIn(niatIdInput: string, password: string): Promise<Result> {
  if (!supabase) return { ok: false, error: "Sign-in isn't set up yet." };
  const niatId = normaliseNiatId(niatIdInput);
  if (!isNiatId(niatId)) return { ok: false, error: NIAT_NOT_REGISTERED };
  const NOT_RUNNING = "The sign-in service isn't running. Please try again in a few minutes.";
  // TEMPORARY: with ?debug=1 in the site's address, the sign-in function says which step failed.
  const debug = new URLSearchParams(window.location.search).get("debug") === "1";
  let response: Response;
  try {
    response = await fetch(debug ? "/api/student-login?debug=1" : "/api/student-login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ niat_id: niatId }),
    });
  } catch (error) {
    // The request never got an answer: offline, or the service is down.
    return { ok: false, error: navigator.onLine ? NOT_RUNNING : authMessage(error as Error) };
  }
  const text = await response.text().catch(() => "");
  let body: { ok?: boolean; error?: string; debug?: unknown } | null = null;
  try {
    body = JSON.parse(text) as { ok?: boolean; error?: string; debug?: unknown };
  } catch {
    // No JSON answer: something other than the sign-in function replied (it isn't running).
  }
  if (!body) {
    return { ok: false, error: debug ? `${NOT_RUNNING} [debug: HTTP ${response.status}, not JSON: ${text.slice(0, 200)}]` : NOT_RUNNING };
  }
  if (!response.ok || !body.ok) {
    const message = body.error || "Sign-in isn't working right now. Please try again in a few minutes.";
    return { ok: false, error: debug && body.debug ? `${message} [debug: ${JSON.stringify(body.debug)}]` : message };
  }
  try {
    // The password is the NIAT ID, so it gets the same tidy-up: no spaces, upper case.
    const { error } = await supabase.auth.signInWithPassword({ email: studentEmail(niatId), password: normaliseNiatId(password) });
    if (!error) return { ok: true };
    if (error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message)) return { ok: false, error: "Incorrect password." };
    return { ok: false, error: authMessage(error) };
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
