import type { Question, Subject, SubjectId, Topic, TopicId } from "../types";
import { questions as webQuestions } from "./questions";
import { topics as webTopics } from "./topics";

export const subjects: Subject[] = [
  {
    id: "web",
    slug: "introduction-to-web-technologies",
    title: "Introduction to Web Technologies",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    eyebrow: "CSE 1161 · B.Tech CSE (AI & ML) · Semester I",
    examChip: "CAT-2 · November 2026",
    facts: [
      { label: "Examination", value: "Continuous Assessment Test 2" },
      { label: "Date", value: "Friday, 20 November 2026", note: "02:30 PM – 04:00 PM" },
      { label: "Marks and time", value: "50 marks · 90 minutes" },
      {
        label: "Paper",
        value: "Part A 5 × 2 = 10",
        note: "Part B 2 × 16 = 32 (either/or) · Part C 1 × 8 = 8 (either/or)",
      },
    ],
    footnote:
      "B.S. Abdur Rahman Crescent Institute of Science and Technology · Batch 2026–2030. Progress is saved in this browser only.",
    topics: webTopics,
  },
];

export const subjectById = Object.fromEntries(subjects.map((subject) => [subject.id, subject])) as Record<
  SubjectId,
  Subject
>;

export const subjectBySlug = Object.fromEntries(subjects.map((subject) => [subject.slug, subject])) as Record<
  string,
  Subject
>;

export const questions: Question[] = [...webQuestions];

export const questionById: Record<string, Question> = Object.fromEntries(
  questions.map((question) => [question.id, question]),
);

export const topicById = Object.fromEntries(
  subjects.flatMap((subject) => subject.topics.map((topic) => [topic.id, topic])),
) as Record<TopicId, Topic>;

export function subjectOfTopic(topicId: TopicId): Subject {
  const subject = subjects.find((item) => item.topics.some((topic) => topic.id === topicId));
  if (!subject) throw new Error(`No subject for ${topicId}`);
  return subject;
}
