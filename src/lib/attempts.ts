import { useSyncExternalStore } from "react";
import { resetLocalProgress } from "../progress";
import type { McqAttempt } from "./db";
import { supabase, UNIQUE_VIOLATION } from "./supabase";

/**
 * MCQ attempts saved in the database (mcq_attempts). The database is the source of truth for the
 * one-attempt rule: after sign-in the student's saved attempts are loaded, and those questions show
 * locked with their saved answer on any device. src/progress.ts still keeps this browser's copy.
 */

export type SavedAttempt = Pick<McqAttempt, "question_key" | "chosen" | "is_correct">;

export type AttemptInput = {
  subjectId: string;
  topicId: string;
  conceptId: string | null;
  questionKey: string;
  chosen: string;
  isCorrect: boolean;
};

/** A stable key for a concept's challenge: subject/topic/concept/challenge-N. */
export function challengeKey(subjectId: string, topicId: string, conceptId: string, index: number) {
  return `${subjectId}/${topicId}/${conceptId}/challenge-${index + 1}`;
}

/** A stable key for a practice-check question: subject/topic/practice/questionId. */
export function practiceKey(subjectId: string, topicId: string, itemId: string) {
  return `${subjectId}/${topicId}/practice/${itemId}`;
}

let attempts: ReadonlyMap<string, SavedAttempt> = new Map();
let loadedFor: string | null = null;
let ready = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function put(attempt: SavedAttempt) {
  const next = new Map(attempts);
  next.set(attempt.question_key, attempt);
  attempts = next;
  emit();
}

export function useAttempts(): ReadonlyMap<string, SavedAttempt> {
  return useSyncExternalStore(subscribe, () => attempts);
}

/** True once the signed-in student's saved attempts have been loaded (or loading gave up). */
export function useAttemptsReady(): boolean {
  return useSyncExternalStore(subscribe, () => ready);
}

/* ------------------------------------------------- retry queue (offline saves) */

const QUEUE_KEY = "qr.pendingAttempts";
const USER_KEY = "qr.user";

type Queued = AttemptInput & { userId: string };

function readQueue(): Queued[] {
  try {
    return JSON.parse(window.localStorage.getItem(QUEUE_KEY) ?? "[]") as Queued[];
  } catch {
    return [];
  }
}

function writeQueue(items: Queued[]) {
  try {
    if (items.length) window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
    else window.localStorage.removeItem(QUEUE_KEY);
  } catch {
    // Storage unavailable: the attempt stays saved for this visit only.
  }
}

async function insert(input: AttemptInput) {
  return supabase!
    .from("mcq_attempts")
    .insert({
      subject_id: input.subjectId,
      topic_id: input.topicId,
      concept_id: input.conceptId,
      question_key: input.questionKey,
      chosen: input.chosen,
      is_correct: input.isCorrect,
    })
    .select("question_key, chosen, is_correct")
    .single<SavedAttempt>();
}

async function flushQueue(userId: string) {
  const queue = readQueue();
  if (!queue.length || !supabase) return;
  const keep: Queued[] = [];
  for (const item of queue) {
    if (item.userId !== userId) {
      keep.push(item);
      continue;
    }
    try {
      const { error } = await insert(item);
      // Saved, or already saved earlier: either way it is in the database now.
      if (error && error.code !== UNIQUE_VIOLATION) keep.push(item);
    } catch {
      keep.push(item);
    }
  }
  writeQueue(keep);
}

/* ---------------------------------------------------------------------- load */

/**
 * Loads the signed-in student's saved attempts. When a different student signs in on this browser, the
 * local progress of the previous one is cleared, so their answers don't lock this student's questions.
 */
export async function loadAttempts(userId: string) {
  if (loadedFor === userId) return;
  loadedFor = userId;
  ready = false;
  attempts = new Map();
  emit();

  try {
    const previous = window.localStorage.getItem(USER_KEY);
    if (previous && previous !== userId) resetLocalProgress();
    window.localStorage.setItem(USER_KEY, userId);
  } catch {
    // Storage unavailable: nothing local to clear.
  }

  if (supabase) {
    try {
      await flushQueue(userId);
      const loaded = new Map<string, SavedAttempt>();
      const PAGE = 1000;
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("mcq_attempts")
          .select("question_key, chosen, is_correct")
          .eq("user_id", userId)
          .order("created_at", { ascending: true })
          .range(from, from + PAGE - 1);
        if (error || !data) break;
        data.forEach((row) => loaded.set(row.question_key, row as SavedAttempt));
        if (data.length < PAGE) break;
      }
      if (loadedFor === userId) {
        // Anything answered while loading stays.
        attempts.forEach((value, key) => loaded.set(key, value));
        attempts = loaded;
      }
    } catch {
      // Offline: questions still lock through this browser's own progress.
    }
  }
  if (loadedFor === userId) {
    ready = true;
    emit();
  }
}

export function clearAttempts() {
  loadedFor = null;
  ready = false;
  attempts = new Map();
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    if (loadedFor) void flushQueue(loadedFor).catch(() => undefined);
  });
}

/* -------------------------------------------------------------------- record */

/**
 * Saves the student's one attempt. If the database already has an answer for this question (code 23505:
 * answered on another device), that saved answer is returned as `existing`, and it is the one to show.
 * Never throws.
 */
export async function recordAttempt(input: AttemptInput): Promise<{ existing: SavedAttempt | null }> {
  const already = attempts.get(input.questionKey);
  if (already) return { existing: already };
  put({ question_key: input.questionKey, chosen: input.chosen, is_correct: input.isCorrect });
  if (!supabase || !loadedFor) return { existing: null };
  const userId = loadedFor;
  try {
    const { error } = await insert(input);
    if (!error) return { existing: null };
    if (error.code === UNIQUE_VIOLATION) {
      const { data } = await supabase
        .from("mcq_attempts")
        .select("question_key, chosen, is_correct")
        .eq("user_id", userId)
        .eq("question_key", input.questionKey)
        .maybeSingle<SavedAttempt>();
      if (data) {
        put(data);
        return { existing: data };
      }
      return { existing: null };
    }
    writeQueue([...readQueue(), { ...input, userId }]);
  } catch {
    writeQueue([...readQueue(), { ...input, userId }]);
  }
  return { existing: null };
}
