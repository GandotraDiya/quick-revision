import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The one Supabase client for the whole site. It only ever uses the anon (public) key: every table is
 * protected by row level security in the database. Never put the service role key in this project.
 */

const url = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** False when the two env variables are missing; the sign-in page then explains what to set. */
export const supabaseConfigured = Boolean(url && anonKey);

export const supabaseUrl = url;
export const supabaseAnonKey = anonKey;

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

/** Postgres "unique_violation": a duplicate roll number, or an MCQ that was already answered. */
export const UNIQUE_VIOLATION = "23505";
