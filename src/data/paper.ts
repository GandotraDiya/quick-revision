import type { AnswerPart, Level, Question, TopicId } from "../types";

export function paperQuestion(input: {
  id: string;
  topicId: TopicId;
  conceptId: string;
  code: string;
  level: Level;
  marks: number;
  subtopic: string;
  statement: string;
  answer: AnswerPart[];
  keywords: string[];
}): Question {
  return {
    ...input,
    classification: input.level === "L3" ? "A" : "F",
    important: false,
  };
}
