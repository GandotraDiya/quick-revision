import type { Question, Subject, SubjectId, Topic, TopicId } from "../types";
import { questions as webQuestions } from "./questions";
import { topics as webTopics } from "./topics";
import { genaiQuestions } from "./genai";
import { genaiTopics } from "./genaiTopic";
import { aimodelsQuestions } from "./aimodels";
import { aimodelsTopics } from "./aimodelsTopic";
import { productivityQuestions } from "./productivity";
import { productivityTopics } from "./productivityTopic";
import { customgptQuestions } from "./customgpt";
import { customgptTopics } from "./customgptTopic";
import { rcatfQuestions } from "./rcatf";
import { rcatfTopics } from "./rcatfTopic";
import { templatesQuestions } from "./templates";
import { templatesTopics } from "./templatesTopic";
import { pyintroQuestions } from "./pyintro";
import { pyintroTopics } from "./pyintroTopic";
import { pyvarsQuestions } from "./pyvars";
import { pyvarsTopics } from "./pyvarsTopic";
import { pyinputQuestions } from "./pyinput";
import { pyinputTopics } from "./pyinputTopic";
import { pystringsQuestions } from "./pystrings";
import { pystringsTopics } from "./pystringsTopic";
import { pyopsQuestions } from "./pyops";
import { pyopsTopics } from "./pyopsTopic";
import { pylogicQuestions } from "./pylogic";
import { pylogicTopics } from "./pylogicTopic";
import { pyifQuestions } from "./pyif";
import { pyifTopics } from "./pyifTopic";
import { pynestedQuestions } from "./pynested";
import { pynestedTopics } from "./pynestedTopic";
import { ennounsQuestions } from "./ennouns";
import { ennounsTopics } from "./ennounsTopic";
import { endeterminersQuestions } from "./endeterminers";
import { endeterminersTopics } from "./endeterminersTopic";
import { ensvaQuestions } from "./ensva";
import { ensvaTopics } from "./ensvaTopic";
import { ensentenceQuestions } from "./ensentence";
import { ensentenceTopics } from "./ensentenceTopic";
import { enparagraphQuestions } from "./enparagraph";
import { enparagraphTopics } from "./enparagraphTopic";
import { enemailQuestions } from "./enemail";
import { enemailTopics } from "./enemailTopic";
import { enreadingQuestions } from "./enreading";
import { enreadingTopics } from "./enreadingTopic";
import { mgcdQuestions } from "./mgcd";
import { mgcdTopics } from "./mgcdTopic";
import { mbitwiseQuestions } from "./mbitwise";
import { mbitwiseTopics } from "./mbitwiseTopic";
import { msignedQuestions } from "./msigned";
import { msignedTopics } from "./msignedTopic";
import { mconvertQuestions } from "./mconvert";
import { mconvertTopics } from "./mconvertTopic";
import { mnumsysQuestions } from "./mnumsys";
import { mnumsysTopics } from "./mnumsysTopic";
import { qclassQuestions } from "./qclass";
import { qclassTopics } from "./qclassTopic";
import { qunitQuestions } from "./qunit";
import { qunitTopics } from "./qunitTopic";
import { qremQuestions } from "./qrem";
import { qremTopics } from "./qremTopic";
import { qdivQuestions } from "./qdiv";
import { qdivTopics } from "./qdivTopic";
import { qfactorsQuestions } from "./qfactors";
import { qfactorsTopics } from "./qfactorsTopic";
import { qhcfQuestions } from "./qhcf";
import { qhcfTopics } from "./qhcfTopic";
import { qmultQuestions } from "./qmult";
import { qmultTopics } from "./qmultTopic";
import { dprefixQuestions } from "./dprefix";
import { dprefixTopics } from "./dprefixTopic";
import { dlistsQuestions } from "./dlists";
import { dlistsTopics } from "./dlistsTopic";
import { dstacksQuestions } from "./dstacks";
import { dstacksTopics } from "./dstacksTopic";
import { dtreesQuestions } from "./dtrees";
import { dtreesTopics } from "./dtreesTopic";
import { dheapsQuestions } from "./dheaps";
import { dheapsTopics } from "./dheapsTopic";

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
  {
    id: "aitools",
    slug: "introduction-to-artificial-intelligence-tools",
    title: "Introduction to Artificial Intelligence Tools",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    eyebrow: "26BTAI116 · B.Tech AI · Semester I",
    examChip: "Mid-Sem 1 · October 2026",
    facts: [
      { label: "Examination", value: "Mid-Semester Examination 1" },
      { label: "Date", value: "Thursday, 15 October 2026" },
    ],
    footnote: "JOY University · Batch 2026–2030. Progress is saved in this browser only.",
    topics: [...genaiTopics, ...aimodelsTopics, ...productivityTopics, ...customgptTopics, ...rcatfTopics, ...templatesTopics],
  },
  {
    id: "programming",
    slug: "computer-programming",
    title: "Computer Programming",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    eyebrow: "26BTAI112 · B.Tech AI · Semester I",
    examChip: "Mid-Sem 1 · October 2026",
    facts: [
      { label: "Examination", value: "Mid-Semester Examination 1" },
      { label: "Date", value: "Thursday, 8 October 2026" },
    ],
    footnote: "JOY University · Batch 2026–2030. Progress is saved in this browser only.",
    topics: [...pyintroTopics, ...pyvarsTopics, ...pyinputTopics, ...pystringsTopics, ...pyopsTopics, ...pylogicTopics, ...pyifTopics, ...pynestedTopics],
  },
  {
    id: "english",
    slug: "communicative-english-foundation",
    title: "Communicative English Foundation",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    eyebrow: "26BTAI911 · B.Tech AI · Semester I",
    examChip: "Mid-Sem 1 · October 2026",
    facts: [
      { label: "Examination", value: "Mid-Semester Examination 1" },
      { label: "Date", value: "Friday, 16 October 2026" },
    ],
    footnote: "JOY University · Batch 2026–2030. Progress is saved in this browser only.",
    topics: [...ennounsTopics, ...endeterminersTopics, ...ensvaTopics, ...ensentenceTopics, ...enparagraphTopics, ...enemailTopics, ...enreadingTopics],
  },
  {
    id: "maths",
    slug: "mathematics-for-computer-science",
    title: "Mathematics for Computer Science",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    eyebrow: "26BTAI114 · B.Tech AI · Semester I",
    examChip: "Mid-Sem 1 · October 2026",
    facts: [
      { label: "Examination", value: "Mid-Semester Examination 1" },
      { label: "Date", value: "Tuesday, 13 October 2026" },
    ],
    footnote: "JOY University · Batch 2026–2030. Progress is saved in this browser only.",
    topics: [...mnumsysTopics, ...mconvertTopics, ...msignedTopics, ...mbitwiseTopics, ...mgcdTopics],
  },
  {
    id: "aptitude",
    slug: "quantitative-aptitude",
    title: "Quantitative Aptitude",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    footnote: "Progress is saved in this browser only.",
    topics: [...qclassTopics, ...qunitTopics, ...qremTopics, ...qdivTopics, ...qfactorsTopics, ...qhcfTopics, ...qmultTopics],
  },
  {
    id: "daa",
    slug: "design-and-analysis-of-algorithms",
    title: "Design and Analysis of Algorithms",
    lede: "Revise one concept at a time: watch the algorithm run step by step, read the answer-key wording, then open the questions that test it.",
    footnote: "Progress is saved in this browser only.",
    topics: [...dprefixTopics, ...dlistsTopics, ...dstacksTopics, ...dtreesTopics, ...dheapsTopics],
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

export const questions: Question[] = [...webQuestions, ...genaiQuestions, ...aimodelsQuestions, ...productivityQuestions, ...customgptQuestions, ...rcatfQuestions, ...templatesQuestions, ...pyintroQuestions, ...pyvarsQuestions, ...pyinputQuestions, ...pystringsQuestions, ...pyopsQuestions, ...pylogicQuestions, ...pyifQuestions, ...pynestedQuestions, ...ennounsQuestions, ...endeterminersQuestions, ...ensvaQuestions, ...ensentenceQuestions, ...enparagraphQuestions, ...enemailQuestions, ...enreadingQuestions, ...mnumsysQuestions, ...mconvertQuestions, ...msignedQuestions, ...mbitwiseQuestions, ...mgcdQuestions, ...qclassQuestions, ...qunitQuestions, ...qremQuestions, ...qdivQuestions, ...qfactorsQuestions, ...qhcfQuestions, ...qmultQuestions, ...dprefixQuestions, ...dlistsQuestions, ...dstacksQuestions, ...dtreesQuestions, ...dheapsQuestions];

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
