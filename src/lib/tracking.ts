import { useEffect } from "react";
import { MAX_SESSION_SECONDS } from "./db";
import { supabase, supabaseAnonKey, supabaseUrl } from "./supabase";

/**
 * Engagement tracking: one view_sessions row per topic or concept page the student opens, with the
 * seconds they were actually active on it.
 *
 * - Every 30 seconds, if the tab is visible and the student interacted (scroll, click, key, touch) in the
 *   last 2 minutes, the seconds since the last tick are added. One tick never adds more than 60 seconds,
 *   so a sleeping laptop can't add hours.
 * - A final update is sent when the student leaves the page or hides the tab.
 * - Tracking never breaks the page: every error is caught and ignored.
 */

export type PageContext = {
  subjectId: string;
  topicId: string;
  conceptId: string | null;
  pagePath: string;
};

const TICK_MS = 30_000;
const IDLE_MS = 120_000;
const MAX_TICK_SECONDS = 60;
const ACTIVITY_EVENTS = ["scroll", "click", "keydown", "touchstart", "pointerdown", "wheel"] as const;

type Session = {
  key: string;
  /** Resolves to the row id once the insert has finished (null if it failed). */
  id: Promise<string | null>;
  rowId: string | null;
  activeSeconds: number;
  /** Seconds counted but not yet sent. */
  dirty: boolean;
  lastTick: number;
  lastActivity: number;
  timer: number | null;
  ended: boolean;
};

let current: Session | null = null;
let accessToken: string | null = null;

function quietly(work: () => unknown) {
  try {
    const result = work();
    if (result instanceof Promise) result.catch(() => undefined);
  } catch {
    // Tracking must never break the page.
  }
}

function now() {
  return Date.now();
}

/**
 * Whether the tab was visible until now. Kept here rather than read from document.visibilityState, because the
 * browser already reports "hidden" inside the visibilitychange event, and the time just before hiding counts.
 */
let tabVisible = typeof document === "undefined" || document.visibilityState === "visible";

/** Adds the active seconds since the last tick, if the student counts as active. */
function count(session: Session) {
  const at = now();
  const elapsed = (at - session.lastTick) / 1000;
  session.lastTick = at;
  const visible = tabVisible;
  const recentlyActive = at - session.lastActivity <= IDLE_MS;
  if (!visible || !recentlyActive || elapsed <= 0) return;
  const add = Math.min(MAX_TICK_SECONDS, Math.round(elapsed));
  const next = Math.min(MAX_SESSION_SECONDS, session.activeSeconds + add);
  if (next !== session.activeSeconds) {
    session.activeSeconds = next;
    session.dirty = true;
  }
}

async function send(session: Session) {
  if (!supabase || !session.dirty) return;
  const id = session.rowId ?? (await session.id);
  if (!id) return;
  session.dirty = false;
  const { error } = await supabase
    .from("view_sessions")
    .update({ active_seconds: session.activeSeconds, last_seen_at: new Date().toISOString() })
    .eq("id", id);
  if (error) session.dirty = true;
}

/**
 * The last update when the page is going away. A normal request can be cancelled as the page unloads, so this
 * one uses fetch with keepalive, straight to the database's REST endpoint, with the student's own token.
 */
function sendFinal(session: Session) {
  if (!session.dirty || !session.rowId || !accessToken || !supabaseUrl) {
    quietly(() => send(session));
    return;
  }
  session.dirty = false;
  quietly(() =>
    fetch(`${supabaseUrl}/rest/v1/view_sessions?id=eq.${encodeURIComponent(session.rowId!)}`, {
      method: "PATCH",
      keepalive: true,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ active_seconds: session.activeSeconds, last_seen_at: new Date().toISOString() }),
    }),
  );
}

function onActivity() {
  if (current) current.lastActivity = now();
}

function onVisibility() {
  const session = current;
  if (!session) {
    tabVisible = document.visibilityState === "visible";
    return;
  }
  if (document.visibilityState === "hidden") {
    if (!tabVisible) return;
    count(session);
    tabVisible = false;
    sendFinal(session);
  } else {
    tabVisible = true;
    // Time while the tab was hidden never counts: start the clock again from here.
    session.lastTick = now();
    session.lastActivity = now();
  }
}

function onPageHide() {
  const session = current;
  if (!session) return;
  count(session);
  sendFinal(session);
}

let listening = false;

function listen() {
  if (listening) return;
  listening = true;
  ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true, capture: true }));
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  // Keep a copy of the access token, so the final keepalive request can be sent without waiting.
  quietly(async () => {
    const { data } = await supabase!.auth.getSession();
    accessToken = data.session?.access_token ?? null;
  });
  quietly(() =>
    supabase!.auth.onAuthStateChange((_event, session) => {
      accessToken = session?.access_token ?? null;
    }),
  );
}

function start(context: PageContext) {
  if (!supabase) return;
  const key = `${context.pagePath}`;
  if (current && current.key === key && !current.ended) return;
  stop();
  listen();
  tabVisible = document.visibilityState === "visible";
  const client = supabase;
  const session: Session = {
    key,
    id: Promise.resolve(null),
    rowId: null,
    activeSeconds: 0,
    dirty: false,
    lastTick: now(),
    // Opening the page counts as interacting with it.
    lastActivity: now(),
    timer: null,
    ended: false,
  };
  // The insert waits one tick, so a page that is left at once (a redirect, or React's development double
  // render) never gets a row.
  session.id = new Promise<string | null>((resolve) => {
    window.setTimeout(async () => {
      if (session.ended) return resolve(null);
      try {
        const { data, error } = await client
          .from("view_sessions")
          .insert({
            subject_id: context.subjectId,
            topic_id: context.topicId,
            concept_id: context.conceptId,
            page_path: context.pagePath,
          })
          .select("id")
          .single<{ id: string }>();
        if (error || !data) return resolve(null);
        session.rowId = data.id;
        resolve(data.id);
      } catch {
        resolve(null);
      }
    }, 0);
  });
  session.timer = window.setInterval(() => {
    quietly(() => {
      count(session);
      return send(session);
    });
  }, TICK_MS);
  current = session;
}

function stop() {
  const session = current;
  if (!session) return;
  current = null;
  session.ended = true;
  if (session.timer != null) window.clearInterval(session.timer);
  quietly(() => {
    count(session);
    return send(session);
  });
}

/**
 * Tracks the page while `context` is set: call it once from the app with the current topic or concept page
 * (or null on any other page). Changing page ends the old session and starts a new one.
 */
export function usePageTracking(context: PageContext | null) {
  const key = context ? `${context.subjectId}|${context.topicId}|${context.conceptId ?? ""}|${context.pagePath}` : "";
  useEffect(() => {
    if (!context) return;
    quietly(() => start(context));
    return () => quietly(stop);
    // `key` captures everything in `context`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
