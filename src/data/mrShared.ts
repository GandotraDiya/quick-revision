import type { AnswerPart } from "../types";

/** Shared helpers for the Python Programming (Malla Reddy) topics. Code and outputs are kept exactly as written. */

export const PY = { heading: "Syntax", panel: "Python" };

export const text = (value: string): AnswerPart => ({ kind: "text", text: value });
/** Several answer lines, one paragraph each. */
export const lines = (value: string): AnswerPart[] => value.split("\n").map((line) => text(line));
export const py = (code: string): AnswerPart => ({ kind: "code", label: "Python", code });
export const out = (code: string): AnswerPart => ({ kind: "code", label: "Output", code });
export const scheme = (value: string): AnswerPart => ({ kind: "scheme", text: value });
export const sample = (value: string): AnswerPart => ({ kind: "sample", text: value });
export const table = (headers: string[], rows: string[][]): AnswerPart => ({ kind: "table", headers, rows });

/** A program in a question statement. */
export const pyStatement = (code: string) => ({ code, label: "Python" });

export { qc } from "./daaShared";
