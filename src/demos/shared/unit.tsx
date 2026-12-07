import { createContext, useContext } from "react";

/**
 * Which subject a demo card belongs to. The registry wraps every non-Web demo in a card with a
 * subject class (subj-py, subj-m, subj-en, subj-ai, subj-qa) and provides this context.
 * Subjects in UPGRADED get the light panels, the new colours and the teaching challenges.
 * Add a subject here when its demos have been upgraded.
 */
export type SubjectKey = "py" | "m" | "en" | "ai" | "qa" | "daa" | "mr";

export const UPGRADED: ReadonlySet<SubjectKey> = new Set<SubjectKey>(["py", "qa", "daa", "mr"]);

export const UnitContext = createContext<{ subject: SubjectKey | null; upgraded: boolean }>({ subject: null, upgraded: false });

export const useUnit = () => useContext(UnitContext);

export function subjectOfKey(key: string): SubjectKey | null {
  if (/^daa-/.test(key)) return "daa";
  if (/^mr-/.test(key)) return "mr";
  if (/^py-/.test(key)) return "py";
  if (/^q-/.test(key)) return "qa";
  if (/^m-/.test(key)) return "m";
  if (/^en-/.test(key)) return "en";
  if (/^(genai|am|pr|cg|rc|tp)-/.test(key)) return "ai";
  return null;
}
