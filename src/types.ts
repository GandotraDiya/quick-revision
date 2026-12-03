export type TopicId =
  | "box"
  | "media"
  | "motion"
  | "layout"
  | "hashing"
  | "prefix"
  | "lists"
  | "markets"
  | "rag"
  | "agents"
  | "descriptive"
  | "chance"
  | "usage"
  | "composition"
  | "prompts"
  | "seating"
  | "relations"
  | "genai"
  | "aimodels"
  | "productivity"
  | "customgpt"
  | "rcatf"
  | "templates"
  | "pyintro"
  | "pyvars"
  | "pyinput"
  | "pystrings"
  | "pyops"
  | "pylogic"
  | "pyif"
  | "pynested"
  | "ennouns"
  | "endeterminers"
  | "ensva"
  | "ensentence"
  | "enparagraph"
  | "enemail"
  | "enreading"
  | "mnumsys"
  | "mconvert"
  | "msigned"
  | "mbitwise"
  | "mgcd"
  | "qclass"
  | "qunit"
  | "qrem"
  | "qdiv"
  | "qfactors"
  | "qhcf"
  | "qmult"
  | "dprefix"
  | "dlists"
  | "dstacks"
  | "dtrees"
  | "dheaps";

export type SubjectId = "web" | "dsa" | "finance" | "stats" | "comms" | "reasoning" | "aitools" | "programming" | "english" | "maths" | "aptitude" | "daa";

export type Level = "L1" | "L2" | "L3";

export type SubjectFact = {
  label: string;
  value: string;
  note?: string;
};

export type Subject = {
  id: SubjectId;
  slug: string;
  title: string;
  lede: string;
  eyebrow?: string;
  examChip?: string;
  facts?: SubjectFact[];
  footnote?: string;
  topics: Topic[];
};

export type AnswerPart =
  | { kind: "text"; text: string }
  | { kind: "bullets"; items: string[] }
  /** `label` names the code panel. Defaults to "CSS". */
  | { kind: "code"; code: string; label?: string }
  | { kind: "note"; text: string }
  | { kind: "table"; headers: string[]; rows: string[][] }
  /** A model paragraph or email: line breaks are kept, and `count` (the word count) sits under it. */
  | { kind: "model"; text: string; count?: string }
  | { kind: "placeholder" }
  /** Worked steps, shown as a numbered list. */
  | { kind: "steps"; items: string[] }
  /** The final answer line, shown highlighted. */
  | { kind: "result"; text: string };

export type Question = {
  id: string;
  topicId: TopicId;
  conceptId: string;
  code: string;
  classification: "F" | "A";
  important: boolean;
  /** Paper tag. L1 and L2 are Foundational; L3 is Applied. */
  level?: Level;
  subtopic: string;
  marks?: number;
  statement: string;
  /** Code shown under the statement, such as the exact output a program must produce. */
  statementCode?: { code: string; label: string };
  /** Words shown in bold inside the statement (for "the word in bold" questions). */
  emphasis?: string[];
  indexOnly?: boolean;
  answer: AnswerPart[];
  keywords: string[];
};

export type Comparison = {
  title: string;
  headers: string[];
  rows: string[][];
  memory: string;
};

export type Concept = {
  id: string;
  title: string;
  summary: string;
  demo: string;
  definition: { term: string; text: string; syntax?: string };
  memory: string[];
  syntax?: string;
  /** Heading and code-panel label for `syntax`. Defaults to "Syntax" and "CSS". */
  syntaxLabel?: { heading: string; panel: string };
  deeper?: string;
  comparisons?: Comparison[];
  questionIds: string[];
  /** Same card also shown here so a neighbouring concept stays connected. */
  alsoShowQuestionIds?: string[];
  searchTerms: string[];
};

export type QuickCheckItem = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type RevisionItem = {
  label: string;
  text: string;
  conceptId: string;
};

export type Topic = {
  id: TopicId;
  title: string;
  summary: string;
  counts: {
    total: number;
    foundational: number;
    applied: number;
    important: number;
  };
  concepts: Concept[];
  revision: RevisionItem[];
  quickCheck: QuickCheckItem[];
};

export type SearchKind = "Concept" | "Definition" | "Question";

export type SearchHit = {
  id: string;
  subjectId: SubjectId;
  topicId: TopicId;
  targetId: string;
  kind: SearchKind;
  title: string;
  detail: string;
};
