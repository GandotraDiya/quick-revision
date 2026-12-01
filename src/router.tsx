import { useMemo, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { subjectBySlug, subjectOfTopic, topicById } from "./data/catalog";
import type { SubjectId, TopicId } from "./types";

export const topicSlugs: Record<TopicId, string> = {
  box: "box-model-and-sizing",
  media: "media-queries",
  motion: "css-animations",
  layout: "flexbox-and-grid",
  hashing: "hashing",
  prefix: "prefix-sums-and-two-sum",
  lists: "linked-lists",
  markets: "finance-fundamentals",
  rag: "rag-and-evaluation",
  agents: "agents-and-indicators",
  descriptive: "descriptive-statistics",
  chance: "probability",
  usage: "grammar-and-connectors",
  composition: "writing-and-order",
  prompts: "prompts-and-dialogue",
  seating: "seating-arrangements",
  relations: "blood-relations",
};

export type Section =
  | { kind: "overview" }
  | { kind: "concept"; conceptId: string }
  | { kind: "revision" }
  | { kind: "practice" };

export type Route =
  | { page: "catalog" }
  | { page: "subject"; subjectId: SubjectId }
  | { page: "topic"; subjectId: SubjectId; topicId: TopicId; section: Section }
  | { page: "questions"; subjectId: SubjectId; topicId: TopicId; focus: string | null }
  | { page: "notfound" };

function topicBase(id: TopicId) {
  return `/subject/${subjectOfTopic(id).slug}/topic/${topicSlugs[id]}`;
}

export const paths = {
  home: () => "/",
  subject: (slug: string) => `/subject/${slug}`,
  topic: (id: TopicId) => topicBase(id),
  concept: (id: TopicId, conceptId: string) => `${topicBase(id)}/concept/${conceptId}`,
  revision: (id: TopicId) => `${topicBase(id)}/revision`,
  practice: (id: TopicId) => `${topicBase(id)}/practice`,
  questions: (id: TopicId, focus?: string) =>
    `${topicBase(id)}/questions${focus ? `?q=${encodeURIComponent(focus)}` : ""}`,
};

export function parseRoute(pathname: string, search: string): Route {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return { page: "catalog" };
  if (parts[0] !== "subject") return { page: "notfound" };
  const subject = subjectBySlug[parts[1]];
  if (!subject) return { page: "notfound" };
  if (parts.length === 2) return { page: "subject", subjectId: subject.id };
  if (parts[2] !== "topic") return { page: "notfound" };

  const topicId = subject.topics.find((topic) => topicSlugs[topic.id] === parts[3])?.id;
  if (!topicId) return { page: "notfound" };

  const rest = parts.slice(4);
  if (rest.length === 0) return { page: "topic", subjectId: subject.id, topicId, section: { kind: "overview" } };
  if (rest.length === 1 && rest[0] === "revision") {
    return { page: "topic", subjectId: subject.id, topicId, section: { kind: "revision" } };
  }
  if (rest.length === 1 && rest[0] === "practice") {
    return { page: "topic", subjectId: subject.id, topicId, section: { kind: "practice" } };
  }
  if (rest.length === 1 && rest[0] === "questions") {
    return { page: "questions", subjectId: subject.id, topicId, focus: new URLSearchParams(search).get("q") };
  }
  if (rest.length === 2 && rest[0] === "concept") {
    const exists = topicById[topicId].concepts.some((concept) => concept.id === rest[1]);
    if (exists) return { page: "topic", subjectId: subject.id, topicId, section: { kind: "concept", conceptId: rest[1] } };
  }
  return { page: "notfound" };
}

const NAV_EVENT = "qr:navigate";

export function navigate(to: string, options: { replace?: boolean } = {}) {
  const current = window.location.pathname + window.location.search;
  if (to !== current) {
    if (options.replace) window.history.replaceState(null, "", to);
    else window.history.pushState(null, "", to);
    window.dispatchEvent(new Event(NAV_EVENT));
  }
  // A focused question scrolls itself into view; everything else starts at the top.
  if (!to.includes("?q=")) window.scrollTo(0, 0);
}

function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(NAV_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(NAV_EVENT, listener);
  };
}

function snapshot() {
  return window.location.pathname + window.location.search;
}

export function useLocation() {
  return useSyncExternalStore(subscribe, snapshot);
}

export function useRoute(): Route {
  const location = useLocation();
  return useMemo(() => {
    const [pathname, search = ""] = location.split("?");
    return parseRoute(pathname, search);
  }, [location]);
}

export function Link({
  to,
  onClick,
  children,
  ...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string }) {
  function handle(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
