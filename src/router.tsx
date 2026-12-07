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
  genai: "generative-ai-fundamentals",
  aimodels: "types-of-ai-models",
  productivity: "ai-tools-for-productivity",
  customgpt: "custom-gpts-and-agent-mode",
  rcatf: "prompt-engineering-with-rcatf",
  templates: "prompt-templates-and-iteration",
  pyintro: "introduction-to-python-and-output",
  pyvars: "variables-and-data-types",
  pyinput: "input-and-type-conversion",
  pystrings: "strings-and-string-operations",
  pyops: "arithmetic-and-relational-operators",
  pylogic: "logical-operators",
  pyif: "conditional-statements",
  pynested: "nested-conditional-statements",
  ennouns: "nouns-pronouns-and-word-functions",
  endeterminers: "determiners-and-quantifiers",
  ensva: "subject-verb-agreement",
  ensentence: "sentence-formation",
  enparagraph: "paragraph-and-opinion-writing",
  enemail: "email-writing",
  enreading: "reading-comprehension",
  mnumsys: "number-systems-and-place-value",
  mconvert: "binary-octal-and-hexadecimal-conversion",
  msigned: "signed-number-representation-and-overflow",
  mbitwise: "bitwise-operations",
  mgcd: "gcd-and-lcm",
  qclass: "classification-of-numbers",
  qunit: "unit-digit-and-cyclicity",
  qrem: "remainders-and-remainder-cycles",
  qdiv: "divisibility-rules",
  qfactors: "factors-and-prime-factorisation",
  qhcf: "hcf-and-lcm",
  qmult: "multiples",
  dprefix: "prefix-sum-sliding-window-and-two-pointers",
  dlists: "linked-lists",
  dstacks: "stacks-and-queues",
  dtrees: "binary-trees-and-binary-search-trees",
  dheaps: "heaps-and-priority-queues",
  mrnested: "nested-loops",
  mrloopctl: "loop-control-statements",
  mrstrcmp: "comparing-strings-and-naming-variables",
  mrlists: "lists",
  mrlistwork: "working-with-lists",
  mrliststr: "lists-and-strings",
  mrfunc: "functions",
  mrargs: "function-arguments",
  mrbuiltin: "built-in-functions",
  mrlistmeth: "list-methods",
  mrtuples: "tuples-and-sequences",
  mrsets: "sets",
  mrsetops: "set-operations",
  mrdict: "dictionaries",
  mrdict2: "dictionaries-2",
  mrdictwork: "working-with-dictionaries",
  mrstdlib: "python-standard-library",
  mradj: "adjectives",
  mrarticles: "articles-a-and-an",
  mrprep: "prepositions-positions-and-movement",
  mrqwords: "question-words",
  mradverbs: "adverbs",
  mrinterj: "interjections",
  mrconj: "conjunctions",
  mrhave: "tenses-possession",
  mrps1: "present-simple-1",
  mrps2: "present-simple-2",
  mrps3: "present-simple-3",
  mrps4: "present-simple-4",
  mrpsscene: "present-simple-scenario-application",
  mrpast1: "past-simple-1",
  mrpast2: "past-simple-2",
  mrpast3: "past-simple-3",
  mremail: "email-writing-formal",
  wahtml: "html5-semantics-and-genai",
  wacss: "css-concepts-selectors-and-specificity",
  wabox: "sizing-overflow-and-box-sizing",
  waflex: "css-flexbox",
  wamedia: "media-queries-and-responsive-pages",
  wagrid: "css-grid-and-flexbox",
  wapos: "css-positioning",
  watail: "tailwind-css",
  mcerr: "error-detection-techniques",
  mcprob: "conditional-probability-and-bayes",
  mcmat: "matrix-applications",
  mcseq: "means-hp-and-agp",
  mcset: "sets-functions-and-binary-operations",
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
  | { page: "signin"; next: string }
  | { page: "signup"; next: string }
  | { page: "reset" }
  | { page: "admin" }
  | { page: "notfound" };

/** Pages anyone can open without signing in. */
export function isPublicRoute(route: Route) {
  return route.page === "signin" || route.page === "signup" || route.page === "reset";
}

/** A safe place to return to after sign-in: a path on this site only, never another site or an auth page. */
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (/^\/(signin|signup|reset-password)\b/.test(value)) return "/";
  return value;
}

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
  signin: (next?: string) => `/signin${next && next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`,
  signup: (next?: string) => `/signup${next && next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`,
  reset: () => "/reset-password",
  admin: () => "/admin",
};

export function parseRoute(pathname: string, search: string): Route {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return { page: "catalog" };
  // The admin dashboard has its own pages under /admin; it reads the rest of the path itself.
  if (parts[0] === "admin") return { page: "admin" };
  if (parts.length === 1) {
    const next = safeNext(new URLSearchParams(search).get("next"));
    if (parts[0] === "signin") return { page: "signin", next };
    if (parts[0] === "signup") return { page: "signup", next };
    if (parts[0] === "reset-password") return { page: "reset" };
  }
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
