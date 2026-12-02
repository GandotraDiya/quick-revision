import type { Question } from "../types";

export const templatesQuestions: Question[] = [
  {
    id: "tp-f1",
    topicId: "templates",
    conceptId: "tp-template",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Prompt template definition",
    marks: 2,
    statement: "What is a prompt template?",
    answer: [
      {
        kind: "bullets",
        items: [
          "A prompt template is a reusable prompt in which the fixed instructions stay the same and only some variable parts change each time.",
          "The variable parts are marked as placeholders, so the same prompt can be used for many topics or people.",
          "It saves time and gives consistent results.",
        ],
      },
      { kind: "note", text: 'Example: "Summarise {{ARTICLE}} in {{NUMBER}} bullet points for a {{AUDIENCE}}."' },
    ],
    keywords: ["reusable prompt", "fixed instructions", "placeholders", "consistent results"],
  },
  {
    id: "tp-f2",
    topicId: "templates",
    conceptId: "tp-placeholder",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Placeholders",
    marks: 2,
    statement: "What is a placeholder in a prompt template? Give one example.",
    answer: [
      {
        kind: "bullets",
        items: [
          "A placeholder is a marked blank in a prompt template, written like {{TOPIC}}, that is replaced with a real value before the prompt is sent.",
          "The double curly braces and capital letters make it easy to spot what must be filled in.",
        ],
      },
      {
        kind: "note",
        text: 'Example: In "Give 5 interview questions for a {{JOBROLE}}", {{JOBROLE}} can be replaced by "data analyst" or "web developer".',
      },
    ],
    keywords: ["marked blank", "replaced with a real value", "double curly braces"],
  },
  {
    id: "tp-f3",
    topicId: "templates",
    conceptId: "tp-iteration",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Prompt iteration",
    marks: 2,
    statement: "What is prompt iteration?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Prompt iteration is the process of improving a prompt step by step: send it, check the answer, change the prompt, and try again until the result is good.",
          "Common changes are the persona (Role), the parameters (length, level, count) and the examples given.",
        ],
      },
      {
        kind: "note",
        text: 'Example: Changing "Explain gravity" to "Explain gravity to a 10-year-old in 3 sentences" after the first answer was too complex.',
      },
    ],
    keywords: ["step by step", "send it, check the answer, change the prompt", "persona", "parameters", "examples"],
  },
  {
    id: "tp-a1",
    topicId: "templates",
    conceptId: "tp-iterate",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Iterating a prompt",
    marks: 5,
    statement:
      'Arjun asked an AI to "Summarise this news article" for his college newsletter. The summary came out too long and too formal for student readers. Describe two ways he can iterate the prompt to improve the result, showing the changed prompt for each.',
    answer: [
      {
        kind: "text",
        text: "Concept: Prompt iteration means improving a prompt step by step after seeing the result. Two common ways are changing the persona (Role), which shifts the viewpoint and style, and adding examples, which shows the AI exactly the format and style wanted. Changing parameters like length also helps.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the problem: the summary is too long and too formal for students.",
          "Way 1 – change the persona and parameters: give a Role that writes for young readers and set a clear length limit.",
          "Check the new result; if the style is still not right, iterate again.",
          "Way 2 – add an example: paste one short sample summary in the wanted style so the AI copies its format and tone.",
        ],
      },
      { kind: "text", text: "Example:" },
      { kind: "text", text: "Way 1 (persona + length):" },
      {
        kind: "note",
        text: "Act as a student editor of a college newsletter. Summarise this news article in 60 words for first-year students, in a simple and friendly style.",
      },
      { kind: "text", text: "Way 2 (adding an example):" },
      {
        kind: "note",
        text: 'Summarise this news article in the same style as this example: "Big news, techies! Our college library now stays open till midnight during exams. Grab your notes and go!" Keep it short, lively and under 60 words.',
      },
      { kind: "text", text: "Result: Both iterations give a short, friendly summary that suits the newsletter." },
    ],
    keywords: ["Find the problem", "Way 1", "Way 2", "persona", "add an example"],
  },
  {
    id: "tp-a2",
    topicId: "templates",
    conceptId: "tp-template",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Interview-prep template",
    marks: 5,
    statement: "Create a reusable prompt template with placeholders for interview preparation, and show it filled in for two different job roles.",
    answer: [
      {
        kind: "text",
        text: "Concept: A prompt template keeps fixed instructions and marks the changing parts as placeholders like {{JOB_ROLE}}. For interview preparation, one good template can serve every student and every job role, giving consistent, well-structured practice each time.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Decide the fixed part: the role of the AI, the number and type of questions, and the output format.",
          "Choose the placeholders: {{JOB_ROLE}}, {{EXPERIENCE_LEVEL}} and {{NUMBER}}.",
          "Write the template using RCATF so every use is well-structured.",
          "Fill in the placeholders with real values for each use.",
        ],
      },
      { kind: "text", text: "Example: Template:" },
      {
        kind: "note",
        text: "Act as an experienced interviewer for {{JOBROLE}} roles. The candidate is {{EXPERIENCELEVEL}}. Ask {{NUMBER}} interview questions, mixing technical and HR questions. After each question, give a short model answer and one tip. Present it as a numbered list. Use a professional but encouraging tone.",
      },
      { kind: "text", text: 'Filled for role 1: JOBROLE = "data analyst", EXPERIENCELEVEL = "a fresher from B.Tech", NUMBER = "5".' },
      {
        kind: "note",
        text: "Act as an experienced interviewer for data analyst roles. The candidate is a fresher from B.Tech. Ask 5 interview questions, mixing technical and HR questions. After each question, give a short model answer and one tip. Present it as a numbered list. Use a professional but encouraging tone.",
      },
      {
        kind: "text",
        text: 'Filled for role 2: JOBROLE = "digital marketing executive", EXPERIENCELEVEL = "someone with 1 year of experience", NUMBER = "7".',
      },
      {
        kind: "note",
        text: "Act as an experienced interviewer for digital marketing executive roles. The candidate is someone with 1 year of experience. Ask 7 interview questions, mixing technical and HR questions. After each question, give a short model answer and one tip. Present it as a numbered list. Use a professional but encouraging tone.",
      },
      { kind: "text", text: "Result: The same template gives a 5-question data-analyst set and a 7-question marketing set without rewriting the prompt." },
    ],
    keywords: ["fixed part", "placeholders", "RCATF", "Fill in"],
  },
  {
    id: "tp-a3",
    topicId: "templates",
    conceptId: "tp-oneoff",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "One-off prompts vs templates",
    marks: 5,
    statement: "Compare one-off prompts with reusable prompt templates, and justify when a student should use each, with an example.",
    answer: [
      {
        kind: "text",
        text: "Concept: A one-off prompt is written for a single use. A reusable template keeps the fixed instructions and uses placeholders for parts that change. Templates save time and give consistent results for repeated tasks, while one-off prompts are fine for unique tasks.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Effort: one-off prompts are written fresh each time; templates are written once and filled in quickly.",
          "Consistency: one-off prompts may vary in quality; templates give the same structure every time.",
          "Flexibility: one-off prompts suit unusual tasks; templates suit repeated tasks with small changes.",
          "Sharing: templates can be shared with classmates or a team.",
        ],
      },
      {
        kind: "table",
        headers: ["Point", "One-off prompt", "Template"],
        rows: [
          ["Written", "Every time", "Once"],
          ["Consistency", "Varies", "High"],
          ["Best for", "Unique tasks", "Repeated tasks"],
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          'One-off: "Suggest a theme for our class farewell party with a budget of ₹10,000." This is a single, unique task.',
          "Template: a student revising 12 chapters uses:",
        ],
      },
      { kind: "note", text: "Explain {{CHAPTER}} in 10 bullet points for a first-year student, then give 3 quick quiz questions." },
      { kind: "text", text: "Only {{CHAPTER}} changes for each chapter." },
      { kind: "text", text: "Result: Use a one-off prompt for unique tasks and a template for repeated tasks such as chapter revision." },
    ],
    keywords: ["Effort", "Consistency", "Flexibility", "Sharing"],
  },
  {
    id: "tp-a4",
    topicId: "templates",
    conceptId: "tp-params",
    code: "A4",
    classification: "A",
    important: false,
    subtopic: "Changing template parameters",
    marks: 5,
    statement:
      "Explain how changing the parameters in a prompt template (such as length, level and number of points) changes the AI's output. Demonstrate with a summarisation template.",
    answer: [
      {
        kind: "text",
        text: "Concept: Parameters are the settings inside a template, such as length, reading level, number of points or tone. They are usually placeholders. Changing a parameter changes the size, depth or style of the output without changing the main task, so one template can serve different needs.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Write a base template with the task fixed and parameters as placeholders.",
          "Change one parameter at a time to see its effect clearly.",
          "Length / number of points: controls how short or detailed the output is.",
          "Level / audience: controls how simple or technical the words are.",
        ],
      },
      { kind: "text", text: "Example: Template:" },
      { kind: "note", text: "Summarise the article below in {{NUMBER}} bullet points for a {{LEVEL}} reader, each point under {{WORDS}} words." },
      {
        kind: "table",
        headers: ["Setting", "NUMBER", "LEVEL", "WORDS", "Output"],
        rows: [
          ["Quick revision", "3", "school student", "12", "3 very short, simple points"],
          ["Class notes", "6", "first-year B.Tech", "20", "6 clear points with key terms"],
          ["Expert brief", "8", "subject expert", "25", "8 detailed, technical points"],
        ],
      },
      { kind: "text", text: "Result: Changing parameters adjusts the length, depth and difficulty of the output, so one template fits many audiences." },
    ],
    keywords: ["Parameters", "Length / number of points", "Level / audience", "one parameter at a time"],
  },
  {
    id: "tp-a5",
    topicId: "templates",
    conceptId: "tp-iterate",
    code: "A5",
    classification: "A",
    important: false,
    subtopic: "Iterating an MCQ template",
    marks: 10,
    statement:
      'A teacher uses the template "Create {{NUMBER}} MCQs on {{TOPIC}}" and finds that the questions are too easy, the answers are missing and the format changes every time. Analyse the problems and show step by step how to iterate the template using persona, parameters and examples. Give the final improved template.',
    answer: [
      {
        kind: "text",
        text: "Concept: A template is only as good as its instructions. When the output has problems, we iterate: find each problem, change one part of the template (persona, parameters or examples), test again and repeat. This turns a weak template into a reliable, reusable one.",
      },
      { kind: "text", text: "Steps:" },
      { kind: "text", text: "Analyse the problems:" },
      {
        kind: "bullets",
        items: [
          "Too easy: the template does not say the difficulty level or the audience.",
          "No answers: the template never asks for answers.",
          "Changing format: no format or example is given, so the AI chooses a new layout each time.",
        ],
      },
      {
        kind: "bullets",
        items: [
          'Iteration 1 – add a persona: "Act as an experienced university examiner." This makes questions more exam-like.',
          "Iteration 2 – add parameters: add {{LEVEL}} and {{DIFFICULTY}} placeholders, and require 4 options, the correct answer and a one-line explanation.",
          "Iteration 3 – add an example: include one sample MCQ in the exact format wanted, so every output copies that layout.",
          "Test with two topics, check that difficulty, answers and format are right, and save the final version.",
        ],
      },
      { kind: "text", text: "Example: Final improved template:" },
      {
        kind: "note",
        text: "Act as an experienced university examiner. Create {{NUMBER}} multiple-choice questions on {{TOPIC}} for {{LEVEL}} students at {{DIFFICULTY}} difficulty. Each question must have 4 options (A–D), the correct answer, and a one-line explanation. Follow this format exactly:\nQ1. Which gas do plants mainly take in for photosynthesis?\nA) Oxygen B) Carbon dioxide C) Nitrogen D) Hydrogen\nAnswer: B – Plants use carbon dioxide and water to make glucose.",
      },
      {
        kind: "text",
        text: 'Filled with NUMBER = "10", TOPIC = "Newton\'s laws", LEVEL = "first-year B.Tech", DIFFICULTY = "medium", the AI gives 10 medium-level questions, each with answer and explanation, in the same format every time.',
      },
      {
        kind: "table",
        headers: ["Problem", "Fix used"],
        rows: [
          ["Too easy", "Persona + {{DIFFICULTY}}, {{LEVEL}}"],
          ["No answers", "Parameter: answer + explanation"],
          ["Changing format", "Example MCQ in the template"],
        ],
      },
      { kind: "text", text: "Result: After three iterations, the template reliably produces exam-level MCQs with answers in a fixed format." },
    ],
    keywords: ["Too easy", "No answers", "Changing format", "Iteration 1", "Iteration 2", "Iteration 3"],
  },
];
