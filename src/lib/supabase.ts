import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The one Supabase client for the whole site. It only ever uses the anon (public) key: every table is
 * protected by row level security in the database. Never put the service role key in this project.
 *
 * The browser never calls *.supabase.co directly: some internet providers block that domain. It calls
 * /supabase/auth/v1/… and /supabase/rest/v1/… on our own site instead, which vercel.json (production) and
 * vite.config.ts (npm run dev) pass on to the Supabase project. Set VITE_SUPABASE_PROXY=off to call
 * Supabase directly.
 */

const directUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** False when the two env variables are missing; the sign-in page then explains what to set. */
export const supabaseConfigured = Boolean(directUrl && anonKey);

const proxied =
  typeof window !== "undefined" && /^https?:$/.test(window.location.protocol) && import.meta.env.VITE_SUPABASE_PROXY !== "off";

/** Where the browser sends Supabase requests: our own /supabase path, or the project itself. */
export const supabaseUrl = proxied ? `${window.location.origin}/supabase` : directUrl;
export const supabaseAnonKey = anonKey;

/**
 * The saved sign-in is named after the Supabase project (as Supabase names it by default), not after the
 * address the requests go to, so everyone stays signed in when the address changes.
 */
function projectRef(url: string) {
  try {
    return new URL(url).hostname.split(".")[0];
  } catch {
    return "local";
  }
}

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: `sb-${projectRef(directUrl)}-auth-token`,
      },
    })
  : null;

/** Postgres "unique_violation": a duplicate roll number, or an MCQ that was already answered. */
export const UNIQUE_VIOLATION = "23505";
