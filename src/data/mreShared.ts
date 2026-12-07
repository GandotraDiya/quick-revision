import type { AnswerPart } from "../types";

/** Shared helpers for the Communicative English Foundation (Malla Reddy) topics. Answers are kept exactly as written. */

export const PATTERN = { heading: "Pattern", panel: "Pattern" };
export const EXAMPLE = { heading: "Example sentence", panel: "Example" };

export const text = (value: string): AnswerPart => ({ kind: "text", text: value });
/** Several answer lines, one paragraph each. */
export const lines = (value: string): AnswerPart[] => value.split("\n").map((line) => text(line));
export const scheme = (value: string): AnswerPart => ({ kind: "scheme", text: value });
export const why = (value: string): AnswerPart => ({ kind: "why", text: value });
export const chips = (label: string, items: string[]): AnswerPart => ({ kind: "chips", label, items });

/** A table written as "a | b | c" lines; the first line is the header row. */
export function pipes(value: string): AnswerPart {
  const [head, ...rows] = value.trim().split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
  return { kind: "table", headers: head, rows };
}
export const pipeTable = (value: string) => {
  const part = pipes(value) as Extract<AnswerPart, { kind: "table" }>;
  return { headers: part.headers, rows: part.rows };
};

/** Words in a text (a word has at least one letter or digit). */
export const wordCount = (value: string) => value.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;

/** A model paragraph, with its word count under it. */
export const modelPara = (value: string): AnswerPart => ({ kind: "model", text: value, count: `${wordCount(value)} words` });

/**
 * A model email. Every line keeps its own line. The word count is for the body only: the "Subject:" line is
 * not counted.
 */
export function modelEmail(value: string): AnswerPart {
  const body = value
    .split("\n")
    .filter((line) => !/^Subject:/.test(line))
    .join(" ");
  return { kind: "model", text: value, count: `${wordCount(body)} words (not counting the subject line)` };
}

export { qc } from "./daaShared";
