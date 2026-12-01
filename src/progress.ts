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

const lastPaths: Partial<Record<TopicId, string>> = read(LAST_KEY, {});

export function rememberTopicPath(topicId: TopicId, path: string) {
  if (lastPaths[topicId] === path) return;
  lastPaths[topicId] = path;
  write(LAST_KEY, lastPaths);
}

export function lastTopicPath(topicId: TopicId): string | undefined {
  return lastPaths[topicId];
}
