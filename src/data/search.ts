import type { SearchHit, SubjectId } from "../types";
import { questions, subjects } from "./catalog";

export const searchHits: SearchHit[] = subjects.flatMap((subject) =>
  subject.topics.flatMap((topic) => {
    const conceptHits: SearchHit[] = topic.concepts.flatMap((concept) => {
      const base: SearchHit[] = [
        {
          id: `concept-${concept.id}`,
          subjectId: subject.id,
          topicId: topic.id,
          targetId: concept.id,
          kind: "Concept",
          title: concept.title,
          detail: topic.title,
        },
        {
          id: `definition-${concept.id}`,
          subjectId: subject.id,
          topicId: topic.id,
          targetId: concept.id,
          kind: "Definition",
          title: concept.definition.term,
          detail: concept.definition.text,
        },
      ];
      const terms = concept.searchTerms.map((term) => ({
        id: `term-${concept.id}-${term}`,
        subjectId: subject.id,
        topicId: topic.id,
        targetId: concept.id,
        kind: "Concept" as const,
        title: term,
        detail: concept.title,
      }));
      return [...base, ...terms];
    });

    const questionHits: SearchHit[] = questions
      .filter((question) => question.topicId === topic.id)
      .map((question) => ({
        id: `question-${question.id}`,
        subjectId: subject.id,
        topicId: topic.id,
        targetId: question.id,
        kind: "Question" as const,
        title: `${question.code}. ${question.statement.replace(/\n/g, " ")}`,
        detail: `${topic.title} · ${question.subtopic}`,
      }));

    return [...conceptHits, ...questionHits];
  }),
);

export function filterHits(query: string, subjectId?: SubjectId): SearchHit[] {
  const needle = query.trim().toLowerCase();
  if (needle.length < 1) return [];
  const seen = new Set<string>();
  const matches: SearchHit[] = [];
  for (const hit of searchHits) {
    if (subjectId && hit.subjectId !== subjectId) continue;
    const haystack = `${hit.title} ${hit.detail}`.toLowerCase();
    if (!haystack.includes(needle)) continue;
    const key = `${hit.kind}-${hit.targetId}-${hit.title.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    matches.push(hit);
    if (matches.length === 12) break;
  }
  return matches;
}
