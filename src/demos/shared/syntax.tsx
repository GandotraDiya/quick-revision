import type { ReactNode } from "react";

/**
 * A tiny Python highlighter for the light code panels: keywords, built-in functions, strings,
 * numbers and comments each get a class (syn-kw, syn-fn, syn-str, syn-num, syn-com).
 * The text itself is never changed, only wrapped.
 */
const KEYWORDS = new Set(["if", "elif", "else", "and", "or", "not", "in", "is", "while", "for", "def", "return", "True", "False", "None", "import", "from", "class", "pass", "break", "continue"]);
const BUILTINS = new Set(["print", "input", "int", "float", "str", "type", "bin", "len", "round", "abs", "range", "bool", "max", "min"]);

const TOKEN = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|“[^”]*”?)|(\b\d+(?:\.\d+)?\b|\b0b[01]+\b)|([A-Za-z_][A-Za-z0-9_]*)/g;

export function highlightLine(line: string, keyPrefix = ""): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  let n = 0;
  while ((match = TOKEN.exec(line))) {
    if (match.index > last) out.push(line.slice(last, match.index));
    const [text, comment, string, number, word] = match;
    const cls = comment ? "syn-com" : string ? "syn-str" : number ? "syn-num" : word && KEYWORDS.has(word) ? "syn-kw" : word && BUILTINS.has(word) ? "syn-fn" : null;
    out.push(cls ? <span key={`${keyPrefix}${n++}`} className={cls}>{text}</span> : text);
    last = match.index + text.length;
    if (text.length === 0) TOKEN.lastIndex += 1;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function highlightPy(code: string): ReactNode[] {
  const lines = code.split("\n");
  return lines.flatMap((line, i) => [...highlightLine(line, `${i}-`), i < lines.length - 1 ? "\n" : ""]);
}

/** Labels of code panels that hold Python. */
export const isPythonLabel = (label: string | undefined) => !!label && /python|\.py\b|program/i.test(label);
