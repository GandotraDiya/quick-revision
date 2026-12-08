import { displayOrder } from "../demos/genaiPractice";
import type { AnswerPart, QuickCheckItem } from "../types";

/** Shared helpers for the Design and Analysis of Algorithms (DAA) topics. */

export const PSEUDO = { heading: "Pseudocode", panel: "Pseudocode" };

/** An algorithm answer, in the question bank's four parts. The pseudocode is kept exactly as written. */
export function algo(concept: string, code: string, example: string, complexity: string): AnswerPart[] {
  return [
    { kind: "text", text: `Concept: ${concept}` },
    { kind: "text", text: "Steps (pseudocode):" },
    { kind: "code", code, label: "Pseudocode" },
    { kind: "text", text: `Example: ${example}` },
    { kind: "text", text: `Complexity: ${complexity}` },
  ];
}

/** An MCQ inside the question list: the statement lists a) to d); the answer shows the option and the reason. */
export function mcqStatement(question: string, options: string[]) {
  return `${question}\n${options.map((option, index) => `${String.fromCharCode(97 + index)}) ${option}`).join("\n")}`;
}

/**
 * A Quick Check MCQ. `answer` is the index of the correct option as written in the question bank (a = 0).
 * The options are shown in a fixed shuffled order (the same every visit), and the answer index follows them.
 */
export function qc(id: string, prompt: string, options: string[], answer: number, explanation: string, context?: string): QuickCheckItem {
  const order = displayOrder(`${id}|${prompt}`, options.length);
  const item: QuickCheckItem = { id, prompt, options: order.map((index) => options[index]), answer: order.indexOf(answer), explanation };
  if (context) item.context = context;
  return item;
}
