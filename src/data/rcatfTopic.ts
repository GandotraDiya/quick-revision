import type { Question, Topic } from "../types";
import { rcatfQuestions } from "./rcatf";

const PROMPT = { heading: "Example prompt", panel: "Prompt" };

export const rcatfTopics: Topic[] = [
  {
    id: "rcatf",
    title: "Prompt Engineering with RCATF",
    summary: "Write clear, structured prompts with Role, Context, Action/Task, Tone and Format, sharpen them with audience, constraints and goals, and reuse them as templates.",
    counts: { total: 8, foundational: 3, applied: 5, important: 4 },
    concepts: [
      {
        id: "rc-pe",
        title: "Prompt engineering",
        summary: "Clear, well-structured prompts get accurate, useful answers with less back-and-forth.",
        demo: "rc-pe",
        definition: {
          term: "Prompt engineering",
          text: "Prompt engineering is the practice of writing clear, well-structured instructions (prompts) so that an AI model gives accurate and useful answers.",
        },
        memory: [
          "A good prompt reduces back-and-forth and wrong guesses by the AI.",
          "The model only knows what the prompt tells it; missing details lead to guesses.",
          "A vague prompt leads to generic or incorrect output and many rounds of clarification.",
          "Like giving clear instructions to a new intern instead of assuming they know the context.",
          "Good prompts save time, give consistent results and reduce wrong assumptions.",
        ],
        syntax: 'Vague:    "Tell me about India"\nFocused:  "List 5 major rivers of India in a table with their length and the states they flow through"',
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Vague prompt versus well-engineered prompt",
            headers: ["", "Vague prompt", "Well-engineered prompt"],
            rows: [
              ["Output", "Generic or incorrect", "Accurate and useful"],
              ["Attempts", "Many rounds of clarification", "Close to the result on the first attempt"],
              ["The model", "Has to guess the missing details", "Knows what is needed"],
            ],
            memory: "Clear in, useful out.",
          },
        ],
        questionIds: ["rc-f1", "rc-a5"],
        searchTerms: ["prompt engineering", "vague prompt", "rivers of India", "back-and-forth"],
      },
      {
        id: "rc-framework",
        title: "RCATF framework",
        summary: "Five parts give a prompt structure: Role, Context, Action/Task, Tone, Format.",
        demo: "rc-framework",
        definition: {
          term: "RCATF",
          text: "RCATF is a framework for writing structured prompts: Role, Context, Action/Task, Tone and Format. It tells the AI who to be, the situation, the task, the style and the layout.",
          syntax: "Role · Context · Action/Task · Tone · Format",
        },
        memory: [
          'R – Role: the persona, e.g. "Act as a career counsellor."',
          "C – Context: background about the situation, user or limits.",
          'A – Action/Task: the specific job, e.g. "Create a resume summary."',
          "T – Tone: the style of language, e.g. friendly, formal, motivating.",
          "F – Format: how the output looks, e.g. table, bullet points, 100 words.",
        ],
        syntax:
          "Act as an academic mentor for engineering students. I am a first-year B.Tech student with mid-semester exams in two weeks. My subjects are Mathematics, Physics, Programming and English. I have about 3 free hours each evening, and Mathematics is my weakest subject. Create a two-week study plan covering all four subjects, with extra time for Mathematics and the last two days for revision. Present it as a day-wise table with columns Day, Subject, Topics and Hours. Keep the tone encouraging and friendly.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "RCATF for the two-week study plan",
            headers: ["Part", "What it gives", "Study-plan example"],
            rows: [
              ["Role", "The persona", "An academic mentor for engineering students"],
              ["Context", "The situation and limits", "First-year B.Tech, exams in two weeks, 3 free hours, weak in Mathematics"],
              ["Action/Task", "The specific job", "A two-week plan, extra Mathematics, last two days for revision"],
              ["Tone", "The style of language", "Encouraging and friendly"],
              ["Format", "How the output looks", "A day-wise table: Day, Subject, Topics, Hours"],
            ],
            memory: "Who, situation, job, style, layout.",
          },
        ],
        questionIds: ["rc-f2", "rc-a2"],
        alsoShowQuestionIds: ["rc-a5"],
        searchTerms: ["RCATF", "Role", "Context", "Action", "Task", "Tone", "Format", "study plan"],
      },
      {
        id: "rc-acg",
        title: "Audience, constraints and goals",
        summary: "Say who it is for, the limits and the purpose. The answer becomes shorter and more focused.",
        demo: "rc-acg",
        definition: {
          term: "Audience, constraints and goals",
          text: "Audience is who the output is for, constraints are limits such as word count, and goals are the purpose. Adding them makes a prompt sharper.",
        },
        memory: [
          "Audience: who it is for, e.g. Class 8 students.",
          "Constraint: a limit, e.g. 150 words.",
          "Goal: the purpose, e.g. to save electricity at home.",
          "They improve consistency of results, give fewer iterations and fewer wrong assumptions.",
        ],
        syntax: "Write a 150-word note on climate change for Class 8 students, to encourage them to save electricity at home.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "What audience, constraints and goals improve",
            headers: ["Improvement", "What it means"],
            rows: [
              ["Consistency of results", "The answers match what is needed each time"],
              ["Fewer iterations", "A usable answer in fewer attempts"],
              ["Fewer wrong assumptions", "The model does not have to guess the level, length or purpose"],
            ],
            memory: "Who, how much, why.",
          },
        ],
        questionIds: ["rc-f3"],
        alsoShowQuestionIds: ["rc-a3"],
        searchTerms: ["audience", "constraints", "goals", "climate change", "word count"],
      },
      {
        id: "rc-context",
        title: "Role of Context",
        summary: "Context tells the AI who the output is for and under what conditions.",
        demo: "rc-context",
        definition: {
          term: "Context",
          text: "In RCATF, Context is the background information about the situation, the user and any limits. It tells the AI who the output is for and under what conditions, so the answer is personalised and realistic instead of generic.",
        },
        memory: [
          "Without Context, the AI must guess age, food habits and lifestyle.",
          "It may suggest non-vegetarian food or costly items.",
          "With Context: vegetarian, daily football, mess food plus one snack.",
          "Context narrows the answers to those that fit the real situation.",
          "Fewer wrong assumptions, so fewer iterations.",
        ],
        syntax:
          "Act as a sports nutritionist. I am a vegetarian hostel student who plays football daily and can eat only mess food plus one snack. Suggest a one-day meal plan in a table with Meal, Food and Reason columns. Keep the tone simple and encouraging.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Without Context versus with Context",
            headers: ["", "Student A (no Context)", "Student B (with Context)"],
            rows: [
              ["Prompt", '"Make me a diet plan."', "Vegetarian hostel student, football daily, mess food plus one snack"],
              ["What the AI does", "Guesses age, food habits and lifestyle", "Knows the diet, activity level and limits"],
              ["Answer", "May include non-vegetarian food or costly items", "Dal, curd and paneer from the mess; banana with peanuts"],
              ["Follow-ups", "Several", "Fewer"],
            ],
            memory: "No context, more guessing.",
          },
        ],
        questionIds: ["rc-a1"],
        searchTerms: ["context", "diet plan", "vegetarian", "hostel", "mess food"],
      },
      {
        id: "rc-roletone",
        title: "Role vs Tone",
        summary: "Role changes what is said. Tone changes how it is said.",
        demo: "rc-roletone",
        definition: {
          term: "Role and Tone",
          text: "Role decides who the AI acts as, which changes the knowledge, viewpoint and content of the answer. Tone decides how the answer sounds, which changes the style of the language but not the expert viewpoint.",
        },
        memory: [
          "Role affects content: a doctor talks about health effects; a teacher about learning and habits.",
          "Tone affects style: formal, friendly, humorous or motivating.",
          "Keep the task fixed to see each effect clearly.",
          "Change the Role → what is said changes. Change the Tone → how it is said changes.",
        ],
        syntax: 'Task: "Explain why students should sleep 8 hours."\nRole = doctor,       Tone = formal\nRole = sports coach, Tone = formal    (content changes)\nRole = doctor,       Tone = friendly  (only style changes)',
        syntaxLabel: { heading: "Example", panel: "One task, two controls" },
        comparisons: [
          {
            title: "Role versus Tone",
            headers: ["Point", "Role", "Tone"],
            rows: [
              ["Controls", "Who is speaking", "How it sounds"],
              ["Changes", "Content and viewpoint", "Word choice and mood"],
              ["Example", '"Act as a doctor"', '"Use a funny tone"'],
            ],
            memory: "Role is what; Tone is how.",
          },
        ],
        questionIds: ["rc-a4"],
        searchTerms: ["role vs tone", "persona", "style", "sleep 8 hours", "content vs style"],
      },
      {
        id: "rc-weak",
        title: "Improving a weak prompt",
        summary: "A weak prompt makes the AI guess. Add RCATF plus audience, constraints and goals.",
        demo: "rc-weak",
        definition: {
          term: "Weak prompt",
          text: "A weak prompt makes the AI guess the purpose, reader, length and style, so the answer is generic. RCATF plus audience, constraints and goals makes it precise.",
        },
        memory: [
          'Role: "Act as a polite college student."',
          "Context: missed two Physics labs due to fever; has a medical certificate.",
          "Task: request a make-up lab. Audience: the Physics lab professor.",
          "Constraints: maximum 120 words, a subject line. Goal: the professor agrees.",
          "Format and Tone: standard email format, respectful and formal.",
        ],
        syntax:
          "Act as a polite college student. I missed two Physics labs last week due to fever and have a medical certificate. Write an email to my Physics lab professor requesting a make-up lab session. Keep it under 120 words with a subject line, in standard email format. Use a respectful, formal tone. The goal is for the professor to agree to a make-up session.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: '"Write an email", part by part',
            headers: ["Added part", "What it fixes"],
            rows: [
              ["Role", "Writes from the right point of view"],
              ["Context", "Gives the real situation: fever, missed labs, medical certificate"],
              ["Action/Task", "States the exact job: request a make-up lab"],
              ["Audience", "The Physics lab professor"],
              ["Constraints", "Maximum 120 words; a subject line"],
              ["Goal", "The professor should agree to a make-up session"],
              ["Format and Tone", "Standard email format; respectful and formal"],
            ],
            memory: "Every guess the AI would make, you answer in the prompt.",
          },
        ],
        questionIds: ["rc-a3"],
        searchTerms: ["weak prompt", "write an email", "make-up lab", "improve a prompt"],
      },
      {
        id: "rc-template",
        title: "Prompt templates with placeholders",
        summary: "Keep the fixed instructions; swap only the placeholders each time.",
        demo: "rc-template",
        definition: {
          term: "Prompt template",
          text: "A prompt template separates the fixed instructions from the variable parts. Variable parts are written as placeholders like {{CONCEPT}} and {{LEVEL}}, which are replaced with real values each time.",
        },
        memory: [
          "Fixed part: the instructions that stay the same.",
          "Placeholders: {{CONCEPT}}, {{LEVEL}}, {{WORD_LIMIT}} change each time.",
          "Reuse the same template for many topics and audiences without rewriting.",
          "Improve a template by changing the persona, the parameters or the examples.",
          "Useful for repeated work like interview preparation or article summaries.",
        ],
        syntax:
          "Act as a patient teacher. Explain {{CONCEPT}} to a {{LEVEL}} student in simple terms, in under {{WORD_LIMIT}} words, with one real-world example. End with one quick question to check understanding.",
        syntaxLabel: { heading: "Template", panel: "Template" },
        comparisons: [
          {
            title: "One template, filled twice",
            headers: ["Placeholder", "Filled once", "Filled again"],
            rows: [
              ["{{CONCEPT}}", "photosynthesis", "inflation"],
              ["{{LEVEL}}", "Class 6", "first-year B.Tech"],
              ["{{WORD_LIMIT}}", "120", "150"],
            ],
            memory: "Same instructions, new values.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["rc-a5"],
        searchTerms: ["template", "placeholder", "{{CONCEPT}}", "reusable prompt"],
      },
    ],
    revision: [
      { label: "Prompt engineering", text: "Clear, well-structured prompts → accurate answers with less back-and-forth.", conceptId: "rc-pe" },
      { label: "RCATF", text: "Role, Context, Action/Task, Tone, Format.", conceptId: "rc-framework" },
      { label: "Sharpen it", text: "Audience, constraints, goals → consistency, fewer iterations, fewer wrong assumptions.", conceptId: "rc-acg" },
      { label: "Context", text: "Who it is for and under what conditions. Missing Context means guessing.", conceptId: "rc-context" },
      { label: "Role vs Tone", text: "Role changes what is said; Tone changes how it is said.", conceptId: "rc-roletone" },
      { label: "Weak prompt", text: '"Write an email" + role, context, task, audience, constraints, goal, format and tone.', conceptId: "rc-weak" },
      { label: "Templates", text: "Fixed instructions + {{PLACEHOLDERS}} replaced with real values each time.", conceptId: "rc-template" },
    ],
    quickCheck: [
      {
        id: "rc-q1",
        prompt: "What does the C in RCATF stand for?",
        options: ["Constraint", "Context", "Content", "Clarity"],
        answer: 1,
        explanation: "C is Context: background details about the situation, user or limits.",
      },
      {
        id: "rc-q2",
        prompt: '"Present it as a table with columns Day, Subject and Hours" is which part?',
        options: ["Role", "Tone", "Format", "Context"],
        answer: 2,
        explanation: "Format is how the output should look.",
      },
      {
        id: "rc-q3",
        prompt: "Changing only the Role from doctor to sports coach changes…",
        options: ["Only the style", "The content and viewpoint", "Nothing", "Only the length"],
        answer: 1,
        explanation: "Role changes what is said. Tone changes how it is said.",
      },
      {
        id: "rc-q4",
        prompt: "Without Context, what does the AI have to do?",
        options: ["Guess", "Refuse", "Ask the teacher", "Use a table"],
        answer: 0,
        explanation: "It must guess the situation, so it may give a generic or unusable answer.",
      },
      {
        id: "rc-q5",
        prompt: "In a template, what is {{LEVEL}}?",
        options: ["A fixed instruction", "A placeholder replaced with a real value each time", "An error", "A tone"],
        answer: 1,
        explanation: "Placeholders are the variable parts of a template.",
      },
      {
        id: "rc-q6",
        prompt: '"150 words" in a prompt is an example of…',
        options: ["An audience", "A constraint", "A goal", "A role"],
        answer: 1,
        explanation: "Constraints are limits such as word count.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(rcatfQuestions.map((question) => [question.id, question]));

for (const topic of rcatfTopics) {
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
    for (const id of concept.alsoShowQuestionIds ?? []) {
      if (!questionById[id]) throw new Error(`Missing related question ${id}`);
    }
  }
  for (const question of rcatfQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
