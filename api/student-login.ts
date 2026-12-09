/**
 * POST /api/student-login  { "niat_id": "N26AP03A001" }
 *
 * Runs on Vercel only (server side). Checks that the NIAT ID is on the super admin's roster and, the first
 * time, creates the student's sign-in and profile. The browser then signs in itself with
 * "<niat id in lowercase>@students.quickrevision.app" and the password the student typed.
 *
 * It answers only { ok: true } or { ok: false, error }: never a key, an email or another student's details.
 *
 * Needs two Vercel environment variables (server only, never VITE_…, never used in src/):
 *   SUPABASE_URL               the project URL (if empty, VITE_SUPABASE_URL is used; it's the same public URL)
 *   SUPABASE_SERVICE_ROLE_KEY  Supabase → Project Settings → API keys → service_role (secret)
 */
// Self-contained on purpose: no imports from src/ (Vercel runs this file on its own with Node ESM) and no
// local-only code (the Vite proxy, the encrypted DNS lookup and loadEnv live in vite.config.ts only).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Node's process.env, typed here without @types/node (and without redeclaring `process`). */
function serverEnv(): { SUPABASE_URL?: string; SUPABASE_SERVICE_ROLE_KEY?: string; urlSource: string | null } {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  // The project URL is public, so the site's own VITE_SUPABASE_URL is fine as a fallback.
  // The service key comes only from SUPABASE_SERVICE_ROLE_KEY.
  const own = env.SUPABASE_URL?.trim();
  const site = env.VITE_SUPABASE_URL?.trim();
  return {
    SUPABASE_URL: own || site || undefined,
    SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
    urlSource: own ? "SUPABASE_URL" : site ? "VITE_SUPABASE_URL" : null,
  };
}

/**
 * What went wrong in this one request. Sent back only with ?debug=1 (temporary, for checking the live site):
 * the step and the error message/code, never a key or an env value.
 */
type Trace = { step?: string; message?: string; code?: string; details?: string };

const clip = (value: unknown, max = 300) => (value === undefined || value === null || value === "" ? undefined : String(value).slice(0, max));

/** Logs the real error for the Vercel logs and notes it in this request's trace. */
function logError(trace: Trace, step: string, error: unknown) {
  trace.step = step;
  if (error && typeof error === "object") {
    const { message, code, details } = error as Record<string, unknown>;
    trace.message = clip(message);
    trace.code = clip(code, 40);
    trace.details = clip(details);
  } else {
    trace.message = clip(error);
  }
  if (error && typeof error === "object") {
    const { message, code, details, hint, status, cause, stack } = error as Record<string, unknown>;
    console.error(`student-login: ${step}`, { message, code, details, hint, status, cause, stack });
  } else {
    console.error(`student-login: ${step}`, error);
  }
}

/** Keep in step with STUDENT_EMAIL_DOMAIN in src/lib/niat.ts. */
const STUDENT_EMAIL_DOMAIN = "students.quickrevision.app";

const NOT_REGISTERED = "This NIAT ID is not registered. Please contact your coordinator.";
const TRY_LATER = "Sign-in isn't working right now. Please try again in a few minutes.";

type RosterRow = {
  id: string;
  niat_id: string;
  full_name: string;
  university: string | null;
  college: string | null;
  section: string | null;
  batch: string | null;
  user_id: string | null;
};

type ProfileRow = { id: string; role: string; email: string };

function reply(status: number, body: { ok: true } | { ok: false; error: string }) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

/* ------------------------------------------------------------- abuse limit */
// A basic limit per address: each server instance remembers the last few minutes on its own. Together with
// "roster only" and the one generic error, this keeps scripted guessing slow and uninformative.

const WINDOW_MS = 5 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function clientIp(request: Request) {
  return (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

/* ------------------------------------------------------------------ helpers */

function normaliseNiatId(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, "").toUpperCase() : "";
}

function studentEmail(niatId: string) {
  return `${niatId.toLowerCase()}@${STUDENT_EMAIL_DOMAIN}`;
}

/** Finds a sign-in by email when Supabase says it already exists (for example a half-finished first try). */
async function findUserIdByEmail(admin: SupabaseClient, email: string): Promise<string | null> {
  const viaProfile = await admin.from("profiles").select("id").eq("email", email).maybeSingle<{ id: string }>();
  if (viaProfile.data) return viaProfile.data.id;
  for (let page = 1; page <= 50; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error || !data) return null;
    const found = data.users.find((user) => user.email?.toLowerCase() === email);
    if (found) return found.id;
    if (data.users.length < 1000) return null;
  }
  return null;
}

/**
 * Makes sure the sign-in `userId` uses the student email and the NIAT ID as its password. Students who
 * signed up with their own email before keep the same account (and so all their progress): only the
 * sign-in email and password change.
 */
async function applyNiatCredentials(trace: Trace, admin: SupabaseClient, userId: string, email: string, niatId: string): Promise<"ok" | "missing" | "failed"> {
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data?.user) {
    if (error && error.status !== 404) {
      logError(trace, "get user", error);
      return "failed";
    }
    return "missing";
  }
  if (data.user.email?.toLowerCase() === email) return "ok";
  const update = await admin.auth.admin.updateUserById(userId, { email, password: niatId, email_confirm: true });
  if (update.error) logError(trace, "update user", update.error);
  return update.error ? "failed" : "ok";
}

/* ------------------------------------------------------------------ handler */

export async function POST(request: Request): Promise<Response> {
  const trace: Trace = {};
  let response: Response;
  try {
    response = await handle(request, trace);
  } catch (error) {
    // Anything unexpected: the real error goes to the Vercel logs, the browser gets the friendly message.
    logError(trace, "unexpected error", error);
    response = reply(500, { ok: false, error: TRY_LATER });
  }
  return wantsDebug(request) ? withDebug(response, trace) : response;
}

/* TEMPORARY debug output, only for requests to /api/student-login?debug=1. Remove once the live site works. */

function wantsDebug(request: Request) {
  try {
    return new URL(request.url, "http://localhost").searchParams.get("debug") === "1";
  } catch {
    return false;
  }
}

async function withDebug(response: Response, trace: Trace): Promise<Response> {
  const env = serverEnv();
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  const debug = {
    status: response.status,
    ...trace,
    env: {
      SUPABASE_URL: Boolean(env.SUPABASE_URL?.trim()),
      SUPABASE_URL_from: env.urlSource,
      SUPABASE_SERVICE_ROLE_KEY: Boolean(env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
      SUPABASE_URL_start: env.SUPABASE_URL ? env.SUPABASE_URL.slice(0, 30) : null,
    },
  };
  return new Response(JSON.stringify({ ...body, debug }), {
    status: response.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

async function handle(request: Request, trace: Trace): Promise<Response> {
  if (limited(clientIp(request))) return reply(429, { ok: false, error: "Too many attempts. Please wait a few minutes and try again." });

  let niatId = "";
  try {
    niatId = normaliseNiatId(((await request.json()) as { niat_id?: unknown })?.niat_id);
  } catch {
    // Not JSON: treated like an unknown NIAT ID below.
  }
  // Letters, digits and dashes only; anything else can't be on the roster.
  if (!/^[A-Z0-9-]{3,40}$/.test(niatId)) return reply(404, { ok: false, error: NOT_REGISTERED });

  const env = serverEnv();
  const url = env.SUPABASE_URL?.trim();
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) {
    const missing = [!url && "SUPABASE_URL (or VITE_SUPABASE_URL)", !serviceKey && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean).join(", ");
    trace.step = "environment";
    trace.message = `missing environment variable(s): ${missing}`;
    console.error(`student-login: ${trace.message}`);
    return reply(500, { ok: false, error: TRY_LATER });
  }
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });

  try {
    const roster = await admin.from("roster").select("*").eq("niat_id", niatId).maybeSingle<RosterRow>();
    if (roster.error) {
      logError(trace, "roster lookup", roster.error);
      return reply(500, { ok: false, error: TRY_LATER });
    }
    const student = roster.data;
    if (!student) return reply(404, { ok: false, error: NOT_REGISTERED });

    const email = studentEmail(niatId);
    let userId: string | null = null;

    // 1. The roster already points at a sign-in.
    if (student.user_id) {
      const state = await applyNiatCredentials(trace, admin, student.user_id, email, niatId);
      if (state === "failed") return reply(500, { ok: false, error: TRY_LATER });
      if (state === "ok") userId = student.user_id;
    }

    // 2. A student who signed up with their own email earlier, with this NIAT ID at the same university.
    if (!userId) {
      let earlierQuery = admin.from("profiles").select("id, role, email").eq("role", "student").ilike("roll_no", niatId);
      // Same university when the roster has one; without one, any university (only a unique match is used).
      if (student.university) earlierQuery = earlierQuery.eq("university", student.university);
      const earlier = await earlierQuery.limit(2);
      const matches = (earlier.data ?? []) as ProfileRow[];
      if (matches.length === 1) {
        const state = await applyNiatCredentials(trace, admin, matches[0].id, email, niatId);
        if (state === "failed") return reply(500, { ok: false, error: TRY_LATER });
        if (state === "ok") userId = matches[0].id;
      }
    }

    // 3. First sign-in: create the account.
    if (!userId) {
      const created = await admin.auth.admin.createUser({
        email,
        password: niatId,
        email_confirm: true,
        user_metadata: { full_name: student.full_name },
      });
      if (created.data?.user) {
        userId = created.data.user.id;
      } else if (created.error && /already|exists|registered/i.test(created.error.message)) {
        userId = await findUserIdByEmail(admin, email);
        if (userId) await admin.auth.admin.updateUserById(userId, { password: niatId, email_confirm: true });
      } else if (created.error && (created.error.code === "weak_password" || /password/i.test(created.error.message))) {
        logError(trace, "password rejected", created.error);
        return reply(400, { ok: false, error: "This NIAT ID can't be used as a password yet. Please contact your coordinator." });
      }
      if (!userId) {
        logError(trace, "create user", created.error ?? "no user returned");
        return reply(500, { ok: false, error: TRY_LATER });
      }
    }

    if (student.user_id !== userId) {
      const link = await admin.from("roster").update({ user_id: userId }).eq("id", student.id);
      if (link.error) {
        logError(trace, "link roster", link.error);
        return reply(409, { ok: false, error: "This NIAT ID is linked to another account. Please contact your coordinator." });
      }
    }

    // 4. The profile follows the roster: same user id, so tracking, scores and help requests stay with it.
    const details = {
      full_name: student.full_name,
      roll_no: niatId,
      university: student.university,
      college: student.college,
      section: student.section,
      batch: student.batch,
    };
    const existing = await admin.from("profiles").select("id, role, email").eq("id", userId).maybeSingle<ProfileRow>();
    if (existing.error) {
      logError(trace, "profile lookup", existing.error);
      return reply(500, { ok: false, error: TRY_LATER });
    }
    if (existing.data && existing.data.role !== "student") {
      // Never turn an admin's account into a student's.
      return reply(403, { ok: false, error: "This account signs in with its email. Please contact your coordinator." });
    }
    const saved = existing.data
      ? await admin.from("profiles").update(details).eq("id", userId)
      : await admin.from("profiles").insert({ id: userId, email, role: "student", ...details });
    if (saved.error) {
      logError(trace, "save profile", saved.error);
      if (saved.error.code === "23505") {
        return reply(409, { ok: false, error: "This NIAT ID is already used by another account. Please contact your coordinator." });
      }
      return reply(500, { ok: false, error: TRY_LATER });
    }

    return reply(200, { ok: true });
  } catch (error) {
    logError(trace, "unexpected error", error);
    return reply(500, { ok: false, error: TRY_LATER });
  }
}

/** Anything but POST. */
export function GET(): Response {
  return reply(405, { ok: false, error: "Use POST." });
}
