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
import { mrnestedQuestions } from "./mrnested";
import { mrnestedTopics } from "./mrnestedTopic";
import { mrloopctlQuestions } from "./mrloopctl";
import { mrloopctlTopics } from "./mrloopctlTopic";
import { mrstrcmpQuestions } from "./mrstrcmp";
import { mrstrcmpTopics } from "./mrstrcmpTopic";
import { mrlistsQuestions } from "./mrlists";
import { mrlistsTopics } from "./mrlistsTopic";
import { mrlistworkQuestions } from "./mrlistwork";
import { mrlistworkTopics } from "./mrlistworkTopic";
import { mrliststrQuestions } from "./mrliststr";
import { mrliststrTopics } from "./mrliststrTopic";
import { mrfuncQuestions } from "./mrfunc";
import { mrfuncTopics } from "./mrfuncTopic";
import { mrargsQuestions } from "./mrargs";
import { mrargsTopics } from "./mrargsTopic";
import { mrbuiltinQuestions } from "./mrbuiltin";
import { mrbuiltinTopics } from "./mrbuiltinTopic";
import { mrlistmethQuestions } from "./mrlistmeth";
import { mrlistmethTopics } from "./mrlistmethTopic";
import { mrtuplesQuestions } from "./mrtuples";
import { mrtuplesTopics } from "./mrtuplesTopic";
import { mrsetsQuestions } from "./mrsets";
import { mrsetsTopics } from "./mrsetsTopic";
import { mrsetopsQuestions } from "./mrsetops";
import { mrsetopsTopics } from "./mrsetopsTopic";
import { mrdictQuestions } from "./mrdict";
import { mrdictTopics } from "./mrdictTopic";
import { mrdict2Questions } from "./mrdict2";
import { mrdict2Topics } from "./mrdict2Topic";
import { mrdictworkQuestions } from "./mrdictwork";
import { mrdictworkTopics } from "./mrdictworkTopic";
import { mrstdlibQuestions } from "./mrstdlib";
import { mrstdlibTopics } from "./mrstdlibTopic";
import { mradjQuestions } from "./mradj";
import { mradjTopics } from "./mradjTopic";
import { mrarticlesQuestions } from "./mrarticles";
import { mrarticlesTopics } from "./mrarticlesTopic";
import { mrprepQuestions } from "./mrprep";
import { mrprepTopics } from "./mrprepTopic";
import { mrqwordsQuestions } from "./mrqwords";
import { mrqwordsTopics } from "./mrqwordsTopic";
import { mradverbsQuestions } from "./mradverbs";
import { mradverbsTopics } from "./mradverbsTopic";
import { mrinterjQuestions } from "./mrinterj";
import { mrinterjTopics } from "./mrinterjTopic";
import { mrconjQuestions } from "./mrconj";
import { mrconjTopics } from "./mrconjTopic";
import { mrhaveQuestions } from "./mrhave";
import { mrhaveTopics } from "./mrhaveTopic";
import { wahtmlQuestions } from "./wahtml";
import { wahtmlTopics } from "./wahtmlTopic";
import { wacssQuestions } from "./wacss";
import { wacssTopics } from "./wacssTopic";
import { waboxQuestions } from "./wabox";
import { waboxTopics } from "./waboxTopic";
import { waflexQuestions } from "./waflex";
import { waflexTopics } from "./waflexTopic";
import { wamediaQuestions } from "./wamedia";
import { wamediaTopics } from "./wamediaTopic";
import { wagridQuestions } from "./wagrid";
import { wagridTopics } from "./wagridTopic";
import { waposQuestions } from "./wapos";
import { waposTopics } from "./waposTopic";
import { watailQuestions } from "./watail";
import { watailTopics } from "./watailTopic";
import { mcerrQuestions } from "./mcerr";
import { mcerrTopics } from "./mcerrTopic";
import { mcprobQuestions } from "./mcprob";
import { mcprobTopics } from "./mcprobTopic";
import { mcmatQuestions } from "./mcmat";
import { mcmatTopics } from "./mcmatTopic";
import { mcseqQuestions } from "./mcseq";
import { mcseqTopics } from "./mcseqTopic";
import { mcsetQuestions } from "./mcset";
import { mcsetTopics } from "./mcsetTopic";

export const subjects: Subject[] = [
  {
    id: "web",
    slug: "introduction-to-web-technologies",
    title: "Introduction to Web Technologies",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    topics: [...webTopics, ...wahtmlTopics, ...wacssTopics, ...waboxTopics, ...waflexTopics, ...wamediaTopics, ...wagridTopics, ...waposTopics, ...watailTopics],
  },
  {
    id: "aitools",
    slug: "introduction-to-artificial-intelligence-tools",
    title: "Introduction to Artificial Intelligence Tools",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    topics: [...genaiTopics, ...aimodelsTopics, ...productivityTopics, ...customgptTopics, ...rcatfTopics, ...templatesTopics],
  },
  {
    id: "programming",
    slug: "computer-programming",
    title: "Computer Programming",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    topics: [...pyintroTopics, ...pyvarsTopics, ...pyinputTopics, ...pystringsTopics, ...pyopsTopics, ...pylogicTopics, ...pyifTopics, ...pynestedTopics, ...mrnestedTopics, ...mrloopctlTopics, ...mrstrcmpTopics, ...mrlistsTopics, ...mrlistworkTopics, ...mrliststrTopics, ...mrfuncTopics, ...mrargsTopics, ...mrbuiltinTopics, ...mrlistmethTopics, ...mrtuplesTopics, ...mrsetsTopics, ...mrsetopsTopics, ...mrdictTopics, ...mrdict2Topics, ...mrdictworkTopics, ...mrstdlibTopics],
  },
  {
    id: "english",
    slug: "communicative-english-foundation",
    title: "Communicative English Foundation",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    topics: [...ennounsTopics, ...endeterminersTopics, ...ensvaTopics, ...ensentenceTopics, ...enparagraphTopics, ...enemailTopics, ...enreadingTopics, ...mradjTopics, ...mrarticlesTopics, ...mrprepTopics, ...mrqwordsTopics, ...mradverbsTopics, ...mrinterjTopics, ...mrconjTopics, ...mrhaveTopics],
  },
  {
    id: "maths",
    slug: "mathematics-for-computer-science",
    title: "Mathematics for Computer Science",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    topics: [...mnumsysTopics, ...mconvertTopics, ...msignedTopics, ...mbitwiseTopics, ...mgcdTopics, ...mcerrTopics, ...mcprobTopics, ...mcmatTopics, ...mcseqTopics, ...mcsetTopics],
  },
  {
    id: "aptitude",
    slug: "quantitative-aptitude",
    title: "Quantitative Aptitude",
    lede: "Revise one concept at a time: try the idea, read the answer-key wording, then open the questions that test it.",
    topics: [...qclassTopics, ...qunitTopics, ...qremTopics, ...qdivTopics, ...qfactorsTopics, ...qhcfTopics, ...qmultTopics],
  },
  {
    id: "daa",
    slug: "design-and-analysis-of-algorithms",
    title: "Design and Analysis of Algorithms",
    lede: "Revise one concept at a time: watch the algorithm run step by step, read the answer-key wording, then open the questions that test it.",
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

export const questions: Question[] = [...webQuestions, ...genaiQuestions, ...aimodelsQuestions, ...productivityQuestions, ...customgptQuestions, ...rcatfQuestions, ...templatesQuestions, ...pyintroQuestions, ...pyvarsQuestions, ...pyinputQuestions, ...pystringsQuestions, ...pyopsQuestions, ...pylogicQuestions, ...pyifQuestions, ...pynestedQuestions, ...ennounsQuestions, ...endeterminersQuestions, ...ensvaQuestions, ...ensentenceQuestions, ...enparagraphQuestions, ...enemailQuestions, ...enreadingQuestions, ...mnumsysQuestions, ...mconvertQuestions, ...msignedQuestions, ...mbitwiseQuestions, ...mgcdQuestions, ...qclassQuestions, ...qunitQuestions, ...qremQuestions, ...qdivQuestions, ...qfactorsQuestions, ...qhcfQuestions, ...qmultQuestions, ...dprefixQuestions, ...dlistsQuestions, ...dstacksQuestions, ...dtreesQuestions, ...dheapsQuestions, ...mrnestedQuestions, ...mrloopctlQuestions, ...mrstrcmpQuestions, ...mrlistsQuestions, ...mrlistworkQuestions, ...mrliststrQuestions, ...mrfuncQuestions, ...mrargsQuestions, ...mrbuiltinQuestions, ...mrlistmethQuestions, ...mrtuplesQuestions, ...mrsetsQuestions, ...mrsetopsQuestions, ...mrdictQuestions, ...mrdict2Questions, ...mrdictworkQuestions, ...mrstdlibQuestions, ...mradjQuestions, ...mrarticlesQuestions, ...mrprepQuestions, ...mrqwordsQuestions, ...mradverbsQuestions, ...mrinterjQuestions, ...mrconjQuestions, ...mrhaveQuestions, ...wahtmlQuestions, ...wacssQuestions, ...waboxQuestions, ...waflexQuestions, ...wamediaQuestions, ...wagridQuestions, ...waposQuestions, ...watailQuestions, ...mcerrQuestions, ...mcprobQuestions, ...mcmatQuestions, ...mcseqQuestions, ...mcsetQuestions];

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
