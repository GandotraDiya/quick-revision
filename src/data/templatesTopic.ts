import type { Question, Topic } from "../types";
import { templatesQuestions } from "./templates";

const PROMPT = { heading: "Example prompt", panel: "Prompt" };
const TEMPLATE = { heading: "Template", panel: "Template" };

export const templatesTopics: Topic[] = [
  {
    id: "templates",
    title: "Prompt Templates and Iteration",
    summary: "Reusable templates with placeholders, and improving prompts step by step with persona, parameters and examples.",
    counts: { total: 8, foundational: 3, applied: 5, important: 2 },
    concepts: [
      {
        id: "tp-template",
        title: "Prompt template",
        summary: "Write it once, reuse it many times, changing only a few words.",
        demo: "tp-template",
        definition: {
          term: "Prompt template",
          text: "A prompt template is a reusable prompt in which the fixed instructions stay the same and only some variable parts change each time.",
        },
        memory: [
          "The variable parts are marked as placeholders.",
          "The same prompt can be used for many topics or people.",
          "It saves time and gives consistent results.",
          "Interview prep: one template serves every student and every job role.",
        ],
        syntax: "Summarise {{ARTICLE}} in {{NUMBER}} bullet points for a {{AUDIENCE}}.",
        syntaxLabel: TEMPLATE,
        comparisons: [
          {
            title: "One interview template, filled for two roles",
            headers: ["Placeholder", "Role 1", "Role 2"],
            rows: [
              ["{{JOBROLE}}", "data analyst", "digital marketing executive"],
              ["{{EXPERIENCELEVEL}}", "a fresher from B.Tech", "someone with 1 year of experience"],
              ["{{NUMBER}}", "5", "7"],
            ],
            memory: "Write once, fill many times.",
          },
        ],
        questionIds: ["tp-f1", "tp-a2"],
        alsoShowQuestionIds: ["rc-a5"],
        searchTerms: ["prompt template", "reusable prompt", "interview template", "fixed instructions"],
      },
      {
        id: "tp-placeholder",
        title: "Placeholders",
        summary: "Like a blank on a form, filled in before you send.",
        demo: "tp-placeholder",
        definition: {
          term: "Placeholder",
          text: "A placeholder is a marked blank in a prompt template, written like {{TOPIC}}, that is replaced with a real value before the prompt is sent.",
        },
        memory: [
          "Written with double curly braces and capital letters, like {{TOPIC}}.",
          "That makes it easy to spot what must be filled in.",
          "It is replaced with a real value before the prompt is sent.",
          '{{JOBROLE}} → "data analyst" or "web developer".',
          "{{PLACEHOLDER}}",
        ],
        syntax: 'Give 5 interview questions for a {{JOBROLE}}\n→ "data analyst"\n→ "web developer"',
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Placeholder before and after filling",
            headers: ["", "In the template", "Sent to the AI"],
            rows: [
              ["Looks like", "{{JOBROLE}}", "data analyst"],
              ["Job", "Marks what must be filled in", "The real value for this use"],
            ],
            memory: "Braces in the template, a real value in the prompt.",
          },
        ],
        questionIds: ["tp-f2"],
        alsoShowQuestionIds: ["tp-a2"],
        searchTerms: ["placeholder", "{{TOPIC}}", "{{JOBROLE}}", "curly braces"],
      },
      {
        id: "tp-iteration",
        title: "Prompt iteration",
        summary: "The first try is rarely the best: check the answer and fix the prompt.",
        demo: "tp-iteration",
        definition: {
          term: "Prompt iteration",
          text: "Prompt iteration is the process of improving a prompt step by step: send it, check the answer, change the prompt, and try again until the result is good.",
        },
        memory: [
          "The loop: send, check, change, try again.",
          "Common changes: the persona (Role), the parameters (length, level, count) and the examples.",
          "Find the problem first, then change one thing.",
          'Example: "Explain gravity" → "Explain gravity to a 10-year-old in 3 sentences".',
          "send → check → change → try again",
        ],
        syntax: "Act as a student editor of a college newsletter. Summarise this news article in 60 words for first-year students, in a simple and friendly style.",
        syntaxLabel: { heading: "Way 1 prompt", panel: "Prompt" },
        comparisons: [
          {
            title: "Arjun's two ways to iterate",
            headers: ["", "Way 1", "Way 2"],
            rows: [
              ["What changes", "The persona and parameters", "An example is added"],
              ["How", "A Role that writes for young readers, and a 60-word limit", "One short sample summary in the wanted style"],
              ["Result", "A short, friendly summary", "A short, friendly summary"],
            ],
            memory: "Change the persona, or show an example.",
          },
        ],
        questionIds: ["tp-f3"],
        alsoShowQuestionIds: ["tp-a1", "tp-a5"],
        searchTerms: ["iteration", "iterate", "send check change", "newsletter summary"],
      },
      {
        id: "tp-oneoff",
        title: "One-off prompts vs templates",
        summary: "One-time job: one-off prompt. Same job again and again: template.",
        demo: "tp-oneoff",
        definition: {
          term: "One-off prompt and template",
          text: "A one-off prompt is written for a single use. A reusable template keeps the fixed instructions and uses placeholders for parts that change.",
        },
        memory: [
          "Effort: one-off written fresh each time; a template written once and filled in quickly.",
          "Consistency: one-off varies; a template gives the same structure every time.",
          "Flexibility: one-off suits unusual tasks; templates suit repeated tasks with small changes.",
          "Templates can be shared with classmates or a team.",
          "Farewell-party theme: one-off. Revising 12 chapters: template.",
        ],
        syntax: "Explain {{CHAPTER}} in 10 bullet points for a first-year student, then give 3 quick quiz questions.",
        syntaxLabel: TEMPLATE,
        comparisons: [
          {
            title: "One-off prompt versus template",
            headers: ["Point", "One-off prompt", "Template"],
            rows: [
              ["Written", "Every time", "Once"],
              ["Consistency", "Varies", "High"],
              ["Best for", "Unique tasks", "Repeated tasks"],
            ],
            memory: "Unique task: one-off. Repeated task: template.",
          },
        ],
        questionIds: ["tp-a3"],
        searchTerms: ["one-off prompt", "reusable", "farewell party", "12 chapters", "consistency"],
      },
      {
        id: "tp-params",
        title: "Changing template parameters",
        summary: "Change the settings and the answer changes size or style, not topic.",
        demo: "tp-params",
        definition: {
          term: "Parameters",
          text: "Parameters are the settings inside a template, such as length, reading level, number of points or tone. They are usually placeholders. Changing a parameter changes the size, depth or style of the output without changing the main task.",
        },
        memory: [
          "Keep the task fixed; make the parameters placeholders.",
          "Change one parameter at a time to see its effect clearly.",
          "Length / number of points: how short or detailed.",
          "Level / audience: how simple or technical the words are.",
          "One template fits many audiences.",
        ],
        syntax: "Summarise the article below in {{NUMBER}} bullet points for a {{LEVEL}} reader, each point under {{WORDS}} words.",
        syntaxLabel: TEMPLATE,
        comparisons: [
          {
            title: "Three settings of one template",
            headers: ["Setting", "NUMBER", "LEVEL", "WORDS", "Output"],
            rows: [
              ["Quick revision", "3", "school student", "12", "3 very short, simple points"],
              ["Class notes", "6", "first-year B.Tech", "20", "6 clear points with key terms"],
              ["Expert brief", "8", "subject expert", "25", "8 detailed, technical points"],
            ],
            memory: "Same task, different size, depth and difficulty.",
          },
        ],
        questionIds: ["tp-a4"],
        searchTerms: ["parameters", "length", "level", "number of points", "summarisation template"],
      },
      {
        id: "tp-iterate",
        title: "Iterating a template: persona, parameters and examples",
        summary: "Fix one thing at a time, test, and repeat.",
        demo: "tp-iterate",
        definition: {
          term: "Iterating a template",
          text: "A template is only as good as its instructions. When the output has problems, we iterate: find each problem, change one part of the template (persona, parameters or examples), test again and repeat.",
        },
        memory: [
          "Too easy → add a persona and {{LEVEL}}, {{DIFFICULTY}}.",
          "No answers → a parameter: answer + explanation.",
          "Changing format → put an example MCQ in the template.",
          "Test with two topics, then save the final version.",
          "Newsletter: change the persona and length, or add an example summary.",
        ],
        syntax:
          "Act as an experienced university examiner. Create {{NUMBER}} multiple-choice questions on {{TOPIC}} for {{LEVEL}} students at {{DIFFICULTY}} difficulty. Each question must have 4 options (A–D), the correct answer, and a one-line explanation. Follow this format exactly:\nQ1. Which gas do plants mainly take in for photosynthesis?\nA) Oxygen B) Carbon dioxide C) Nitrogen D) Hydrogen\nAnswer: B – Plants use carbon dioxide and water to make glucose.",
        syntaxLabel: { heading: "Final template", panel: "Template" },
        comparisons: [
          {
            title: "Problem and fix",
            headers: ["Problem", "Fix used"],
            rows: [
              ["Too easy", "Persona + {{DIFFICULTY}}, {{LEVEL}}"],
              ["No answers", "Parameter: answer + explanation"],
              ["Changing format", "Example MCQ in the template"],
            ],
            memory: "Persona for level, parameters for content, an example for format.",
          },
        ],
        questionIds: ["tp-a1", "tp-a5"],
        searchTerms: ["MCQ template", "persona", "examples", "too easy", "changing format"],
      },
    ],
    revision: [
      { label: "Template", text: "Fixed instructions + placeholders. Saves time, consistent results.", conceptId: "tp-template" },
      { label: "Placeholder", text: "A marked blank like {{TOPIC}}, replaced with a real value before sending.", conceptId: "tp-placeholder" },
      { label: "Iteration", text: "Send → check → change → try again. Change persona, parameters or examples.", conceptId: "tp-iteration" },
      { label: "One-off or template", text: "Unique task: one-off. Repeated task: template.", conceptId: "tp-oneoff" },
      { label: "Parameters", text: "NUMBER, LEVEL, WORDS change size, depth and difficulty, not the task.", conceptId: "tp-params" },
      { label: "Fixing a template", text: "Too easy: persona + level. No answers: parameter. Changing format: example.", conceptId: "tp-iterate" },
    ],
    quickCheck: [
      {
        id: "tp-q1",
        prompt: "In a prompt template, what stays the same each time?",
        options: ["The placeholders", "The fixed instructions", "The values", "Nothing"],
        answer: 1,
        explanation: "The fixed instructions stay the same; only the placeholders change.",
      },
      {
        id: "tp-q2",
        prompt: "How is a placeholder usually written?",
        options: ["(topic)", "{{TOPIC}}", "#topic", "TOPIC!"],
        answer: 1,
        explanation: "Double curly braces and capital letters make it easy to spot.",
      },
      {
        id: "tp-q3",
        prompt: "What is the order of prompt iteration?",
        options: ["Send, check, change, try again", "Change, delete, send", "Send once and stop", "Check, send, stop"],
        answer: 0,
        explanation: "Improve the prompt step by step until the result is good.",
      },
      {
        id: "tp-q4",
        prompt: "Choosing a theme for the class farewell party is best done with…",
        options: ["A one-off prompt", "A reusable template", "No prompt", "Twelve prompts"],
        answer: 0,
        explanation: "It is a single, unique task.",
      },
      {
        id: "tp-q5",
        prompt: "Changing {{LEVEL}} from school student to subject expert makes the output…",
        options: ["Simpler", "More technical", "Off-topic", "Exactly the same"],
        answer: 1,
        explanation: "Level controls how simple or technical the words are.",
      },
      {
        id: "tp-q6",
        context: "A teacher uses the template \"Create {{NUMBER}} MCQs on {{TOPIC}}\" to make quiz questions. The layout of the questions and options comes out different every time.",
        prompt: "The MCQ format changes every time. Which fix works?",
        options: ["Add a persona", "Add an example MCQ in the template", "Add {{NUMBER}}", "Remove the topic"],
        answer: 1,
        explanation: "An example in the exact format makes every output copy that layout.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(templatesQuestions.map((question) => [question.id, question]));

for (const topic of templatesTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = questionById[id];
      if (!question) throw new Error(`Missing question ${id}`);
      if (question.conceptId !== concept.id) {
        throw new Error(`${id} is listed on ${concept.id} but belongs to ${question.conceptId}`);
      }
      seen.add(id);
    }
    // rc-a5 belongs to the RCATF topic, so only this topic's own related questions are checked here.
    for (const id of concept.alsoShowQuestionIds ?? []) {
      if (id.startsWith("tp-") && !questionById[id]) throw new Error(`Missing related question ${id}`);
    }
  }
  for (const question of templatesQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
