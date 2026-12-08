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
  | "dheaps"
  | "mrnested"
  | "mrloopctl"
  | "mrstrcmp"
  | "mrlists"
  | "mrlistwork"
  | "mrliststr"
  | "mrfunc"
  | "mrargs"
  | "mrbuiltin"
  | "mrlistmeth"
  | "mrtuples"
  | "mrsets"
  | "mrsetops"
  | "mrdict"
  | "mrdict2"
  | "mrdictwork"
  | "mrstdlib"
  | "mradj"
  | "mrarticles"
  | "mrprep"
  | "mrqwords"
  | "mradverbs"
  | "mrinterj"
  | "mrconj"
  | "mrhave"
  | "mrps1"
  | "mrps2"
  | "mrps3"
  | "mrps4"
  | "mrpsscene"
  | "mrpast1"
  | "mrpast2"
  | "mrpast3"
  | "mremail"
  | "wahtml"
  | "wacss"
  | "wabox"
  | "waflex"
  | "wamedia"
  | "wagrid"
  | "wapos"
  | "watail"
  | "mcerr"
  | "mcprob"
  | "mcmat"
  | "mcseq"
  | "mcset";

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
  | { kind: "result"; text: string }
  /** A marking-scheme line ("Scheme: … – 1M"), shown in a small "Marking scheme" box. */
  | { kind: "scheme"; text: string }
  /** A "Sample input:" line, shown as a small labelled line above the output. */
  | { kind: "sample"; text: string }
  /** A "Why:" line, shown in a small "Why" box. */
  | { kind: "why"; text: string }
  /** Words shown as chips under a label, such as "Irregular verbs used". */
  | { kind: "chips"; label: string; items: string[] };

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
  /** A table shown under the statement, such as a timetable the question is about. */
  statementTable?: { headers: string[]; rows: string[][] };
  /** Words shown in bold inside the statement (for "the word in bold" questions). */
  emphasis?: string[];
  indexOnly?: boolean;
  /** Where the question was set, such as "Mid-2 Set 1, Q4", shown as a small grey tag. */
  source?: string;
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
  /** A short "Context" box shown above the question: a term or situation it needs (1–3 lines). */
  context?: string;
};

export type RevisionItem = {
  label: string;
  text: string;
  conceptId: string;
};

export type Topic = {
  id: TopicId;
  title: string;
  /** A small line under the title saying what this part covers (e.g. "Negatives"). */
  subtitle?: string;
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
  /** One exam tip from the marking schemes, shown on the overview and the quick revision page. */
  examTip?: string;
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
