import { useSyncExternalStore } from "react";
import type { Topic, TopicId } from "./types";

/** Which concepts the student has ticked off, and where they last were in each topic. Kept in this browser only. */

const REVISED_KEY = "qr.revised";
const LAST_KEY = "qr.lastPath";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode). Progress then lasts for this visit only.
  }
}

let revised: ReadonlySet<string> = new Set(read<string[]>(REVISED_KEY, []));
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function revisedKey(topicId: TopicId, conceptId: string) {
  return `${topicId}/${conceptId}`;
}

export function useRevised(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, () => revised);
}

export function toggleRevised(topicId: TopicId, conceptId: string) {
  const key = revisedKey(topicId, conceptId);
  const next = new Set(revised);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  revised = next;
  write(REVISED_KEY, [...next]);
  listeners.forEach((listener) => listener());
}

export function revisedCount(topic: Topic, set: ReadonlySet<string>) {
  return topic.concepts.filter((concept) => set.has(revisedKey(topic.id, concept.id))).length;
}

export const POINTS_PER_STAGE = 10;

/**
 * Mini-challenge results per concept: the score of the student's one and only attempt, with each answer,
 * so the questions stay locked when the student comes back. Kept in this browser only.
 */

const CHALLENGE_KEY = "qr.challenges";

export type ChallengeResult = { score: number; total: number; results?: (boolean | null)[]; picks?: (number | null)[] };

let challenges: Readonly<Record<string, ChallengeResult>> = read(CHALLENGE_KEY, {});

export function useChallenges(): Readonly<Record<string, ChallengeResult>> {
  return useSyncExternalStore(subscribe, () => challenges);
}

/** Saves the first complete attempt only. Later calls never overwrite it, so the score is the real one. */
/* Stages whose concept page shows a "Try a challenge" strip (registered when the strip appears). */
let withChallenge: ReadonlySet<string> = new Set();

export function markHasChallenge(key: string) {
  if (withChallenge.has(key)) return;
  withChallenge = new Set(withChallenge).add(key);
  listeners.forEach((listener) => listener());
}

export function useHasChallenge(key: string): boolean {
  return useSyncExternalStore(subscribe, () => withChallenge.has(key));
}

/** Every question of the stage's challenge has been answered. */
export function challengeFinished(result: ChallengeResult | undefined): boolean {
  return Boolean(result?.results && result.results.length === result.total && result.results.every((value) => value != null));
}

export function saveChallenges(topicId: TopicId, conceptId: string, score: number, total: number, results: (boolean | null)[], picks: (number | null)[]) {
  const key = revisedKey(topicId, conceptId);
  const first = challenges[key];
  if (first?.results && first.total === total) return;
  challenges = { ...challenges, [key]: { score, total, results, picks } };
  write(CHALLENGE_KEY, challenges);
  listeners.forEach((listener) => listener());
}

/**
 * Clears this browser's progress when a different student signs in on it, so the previous student's
 * answers don't lock this student's questions. Their own saved attempts load from the database instead.
 */
export function resetLocalProgress() {
  revised = new Set();
  challenges = {};
  for (const key of Object.keys(lastPaths) as TopicId[]) delete lastPaths[key];
  try {
    window.localStorage.removeItem(REVISED_KEY);
    window.localStorage.removeItem(CHALLENGE_KEY);
    window.localStorage.removeItem(LAST_KEY);
  } catch {
    // Storage unavailable: nothing was kept.
  }
  listeners.forEach((listener) => listener());
}

const lastPaths: Partial<Record<TopicId, string>> = read(LAST_KEY, {});

export function rememberTopicPath(topicId: TopicId, path: string) {
  if (lastPaths[topicId] === path) return;
  lastPaths[topicId] = path;
  write(LAST_KEY, lastPaths);
}

export function lastTopicPath(topicId: TopicId): string | undefined {
  return lastPaths[topicId];
}
