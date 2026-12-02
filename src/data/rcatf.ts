import type { Question } from "../types";

export const rcatfQuestions: Question[] = [
  {
    id: "rc-f1",
    topicId: "rcatf",
    conceptId: "rc-pe",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Prompt engineering definition",
    marks: 2,
    statement: "What is prompt engineering?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Prompt engineering is the practice of writing clear, well-structured instructions (prompts) so that an AI model gives accurate and useful answers.",
          "A good prompt reduces back-and-forth and wrong guesses by the AI.",
        ],
      },
      {
        kind: "note",
        text: 'Example: Instead of "Tell me about India," writing "List 5 major rivers of India in a table with their length and the states they flow through" gets a focused answer.',
      },
    ],
    keywords: ["clear, well-structured instructions", "accurate and useful", "back-and-forth"],
  },
  {
    id: "rc-f2",
    topicId: "rcatf",
    conceptId: "rc-framework",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "RCATF full form",
    marks: 3,
    statement: "Expand RCATF and state the meaning of each component in one line.",
    answer: [
      { kind: "text", text: "RCATF is a framework for writing structured prompts." },
      {
        kind: "bullets",
        items: [
          'R – Role: the persona the AI should take, e.g. "Act as a career counsellor."',
          "C – Context: background details about the situation, user or limits.",
          'A – Action/Task: the specific job to do, e.g. "Create a resume summary."',
          "T – Tone: the style of language, e.g. friendly, formal, motivating.",
          "F – Format: how the output should look, e.g. table, bullet points, 100 words.",
        ],
      },
    ],
    keywords: ["Role", "Context", "Action/Task", "Tone", "Format"],
  },
  {
    id: "rc-f3",
    topicId: "rcatf",
    conceptId: "rc-acg",
    code: "F3",
    classification: "F",
    important: true,
    subtopic: "Audience, constraints and goals",
    marks: 2,
    statement:
      'A student\'s prompt "Write about climate change" gives a long, generic answer. Rewrite this prompt by adding an audience, a constraint and a goal, and state which three things this typically improves.',
    answer: [
      { kind: "text", text: "Adding audience (who it is for), constraints (limits such as word count) and goals (purpose) typically improves:" },
      {
        kind: "bullets",
        items: [
          "Consistency of results: the answers match what is needed each time.",
          "Fewer iterations: the student gets a usable answer in fewer attempts.",
          "Fewer wrong assumptions: the model does not have to guess the level, length or purpose.",
        ],
      },
      { kind: "text", text: 'Rewritten prompt: "Write a 150-word note on climate change for Class 8 students, to encourage them to save electricity at home."' },
      { kind: "text", text: "Here the audience is Class 8 students, the constraint is 150 words and the goal is to encourage them to save electricity." },
    ],
    keywords: ["Consistency of results", "Fewer iterations", "Fewer wrong assumptions"],
  },
  {
    id: "rc-a1",
    topicId: "rcatf",
    conceptId: "rc-context",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Role of Context",
    marks: 5,
    statement:
      'Two students ask an AI for a diet plan. Student A writes "Make me a diet plan." Student B writes "I am a vegetarian hostel student, I play football daily and I can only eat mess food plus one snack." Using this example, explain the role of the Context component in RCATF and what happens when Context is missing.',
    answer: [
      {
        kind: "text",
        text: "Concept: In RCATF, Context is the background information about the situation, the user and any limits. It tells the AI who the output is for and under what conditions, so the answer is personalised and realistic instead of generic.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Without Context (Student A): the AI must guess age, food habits and lifestyle, so it may suggest non-vegetarian food or costly items. The student needs several follow-up prompts.",
          "With Context (Student B): the AI knows the diet (vegetarian), the activity level (daily football) and the limits (mess food plus one snack).",
          "Context narrows the possible answers to those that fit the real situation.",
          "Context reduces wrong assumptions, so fewer iterations are needed.",
        ],
      },
      { kind: "text", text: "Example: Student B's full prompt:" },
      {
        kind: "note",
        text: "Act as a sports nutritionist. I am a vegetarian hostel student who plays football daily and can eat only mess food plus one snack. Suggest a one-day meal plan in a table with Meal, Food and Reason columns. Keep the tone simple and encouraging.",
      },
      { kind: "text", text: "The AI suggests dal, curd and paneer from the mess and a banana with peanuts as the snack." },
      {
        kind: "text",
        text: "Result: Context turns a generic diet plan into one Student B can actually follow; without it, Student A gets an unusable, guessed answer.",
      },
    ],
    keywords: ["Without Context", "With Context", "narrows", "wrong assumptions"],
  },
  {
    id: "rc-a2",
    topicId: "rcatf",
    conceptId: "rc-framework",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "RCATF study-plan prompt",
    marks: 5,
    statement:
      "Using the RCATF framework, describe what each component would look like for a prompt asking an AI to create a two-week study plan for a first-year B.Tech student, and write the final prompt.",
    answer: [
      {
        kind: "text",
        text: "Concept: RCATF (Role, Context, Action/Task, Tone, Format) gives a prompt a clear structure, so the AI knows who to be, the situation, the task, the layout and the style. This gives a useful plan on the first attempt.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          'Role: "Act as an academic mentor for engineering students."',
          "Context: first-year B.Tech student, mid-semester exams in two weeks, four subjects, about 3 free hours each evening, weak in Mathematics.",
          'Action/Task: "Create a two-week study plan covering all four subjects, with extra time for Mathematics and the last two days for revision."',
          'Tone: "Encouraging and friendly."',
          'Format: "Present it as a day-wise table with columns Day, Subject, Topics and Hours."',
        ],
      },
      { kind: "text", text: "Example: Final prompt:" },
      {
        kind: "note",
        text: "Act as an academic mentor for engineering students. I am a first-year B.Tech student with mid-semester exams in two weeks. My subjects are Mathematics, Physics, Programming and English. I have about 3 free hours each evening, and Mathematics is my weakest subject. Create a two-week study plan covering all four subjects, with extra time for Mathematics and the last two days for revision. Present it as a day-wise table with columns Day, Subject, Topics and Hours. Keep the tone encouraging and friendly.",
      },
      { kind: "text", text: "Result: A 14-day table with extra Mathematics time and final revision days." },
    ],
    keywords: ["Role", "Context", "Action/Task", "Tone", "Format"],
  },
  {
    id: "rc-a3",
    topicId: "rcatf",
    conceptId: "rc-weak",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Improving a weak prompt",
    marks: 5,
    statement: 'Improve the weak prompt "Write an email" using RCATF and by adding audience, constraints and goals. Show the improved prompt and explain each improvement.',
    answer: [
      {
        kind: "text",
        text: "Concept: A weak prompt makes the AI guess the purpose, reader, length and style, so the answer is generic. RCATF plus audience, constraints and goals makes it precise.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          'Role: add "Act as a polite college student" so the AI writes from the right point of view.',
          'Context: add the situation: "I missed two Physics labs due to fever and have a medical certificate."',
          'Action/Task: state the exact task: "Write an email to request permission to make up the missed labs."',
          'Audience: "The email is to my Physics lab professor."',
          'Constraints: "Maximum 120 words; include a subject line."',
          'Goal: "The professor should agree to a make-up session."',
          'Format and Tone: "Standard email format; respectful and formal tone."',
        ],
      },
      { kind: "text", text: "Example: Improved prompt:" },
      {
        kind: "note",
        text: "Act as a polite college student. I missed two Physics labs last week due to fever and have a medical certificate. Write an email to my Physics lab professor requesting a make-up lab session. Keep it under 120 words with a subject line, in standard email format. Use a respectful, formal tone. The goal is for the professor to agree to a make-up session.",
      },
      { kind: "text", text: "Result: A short, formal email with a subject line, a reason and a polite request, needing little editing." },
    ],
    keywords: ["Role", "Context", "Action/Task", "Audience", "Constraints", "Goal", "Format and Tone"],
  },
  {
    id: "rc-a4",
    topicId: "rcatf",
    conceptId: "rc-roletone",
    code: "A4",
    classification: "A",
    important: false,
    subtopic: "Role vs Tone",
    marks: 5,
    statement: "Compare the Role and Tone components of RCATF. Show, with one task, how changing only the Role and then only the Tone changes the AI's answer.",
    answer: [
      {
        kind: "text",
        text: "Concept: Role decides who the AI acts as, which changes the knowledge, viewpoint and content of the answer. Tone decides how the answer sounds, which changes the style of the language but not the expert viewpoint. Both are separate controls in RCATF.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Role affects content: a doctor talks about health effects; a teacher talks about learning and habits.",
          "Tone affects style: the same content can sound formal, friendly, humorous or motivating.",
          "Keep the task fixed to see each effect clearly.",
        ],
      },
      {
        kind: "table",
        headers: ["Point", "Role", "Tone"],
        rows: [
          ["Controls", "Who is speaking", "How it sounds"],
          ["Changes", "Content and viewpoint", "Word choice and mood"],
          ["Example", '"Act as a doctor"', '"Use a funny tone"'],
        ],
      },
      { kind: "text", text: 'Example: Task: "Explain why students should sleep 8 hours."' },
      {
        kind: "bullets",
        items: [
          'Role = doctor, Tone = formal: "Adequate sleep supports memory consolidation and immune function..."',
          'Role = sports coach, Tone = formal: "Sleep is when your muscles recover and your reaction speed improves..." (content changes)',
          'Role = doctor, Tone = friendly: "Your brain files today\'s lessons while you sleep, so give it a full 8 hours!" (only style changes)',
        ],
      },
      { kind: "text", text: "Result: Changing the Role changes what is said; changing the Tone changes how it is said." },
    ],
    keywords: ["Role affects content", "Tone affects style", "what is said", "how it is said"],
  },
  {
    id: "rc-a5",
    topicId: "rcatf",
    conceptId: "rc-pe",
    code: "A5",
    classification: "A",
    important: true,
    subtopic: "Prompt engineering, RCATF and templates",
    marks: 15,
    statement:
      "Write a comprehensive explanation of prompt engineering, covering: why it matters, the RCATF framework with a worked example, and how templates with placeholders make prompts reusable, with an illustrative template.",
    answer: [
      {
        kind: "text",
        text: "Concept: Prompt engineering is the practice of crafting clear, well-structured prompts so that a language model gives accurate and useful responses. It matters because a vague prompt often leads to generic or incorrect output and many rounds of clarification, while a well-engineered prompt gets close to the desired result on the first attempt. It is like giving clear instructions to a new intern instead of assuming they already know the context. Good prompts save time, give consistent results and reduce wrong assumptions by the model.",
      },
      { kind: "text", text: "Steps:" },
      { kind: "text", text: "Why it matters:" },
      {
        kind: "bullets",
        items: [
          "The model only knows what the prompt tells it, so missing details lead to guesses.",
          "Clear prompts mean fewer iterations, more consistent answers and fewer wrong assumptions.",
        ],
      },
      { kind: "text", text: "The RCATF framework: a prompt is built from five parts." },
      {
        kind: "bullets",
        items: [
          'Role: the persona the AI adopts, e.g. "Act as a nutritionist."',
          'Context: background and limits, e.g. "The client is a vegetarian college athlete."',
          'Action/Task: the specific instruction, e.g. "Create a one-week meal plan."',
          'Tone: the style of language, e.g. "friendly and motivating."',
          'Format: the structure of the output, e.g. "a table with columns Day, Meal and Calories."',
        ],
      },
      { kind: "text", text: "Adding the audience, constraints and goals makes the prompt even sharper." },
      { kind: "text", text: "Templates with placeholders:" },
      {
        kind: "bullets",
        items: [
          "A prompt template separates the fixed instructions from the variable parts.",
          "Variable parts are written as placeholders like {{CONCEPT}} and {{LEVEL}}, which are replaced with real values each time.",
          "The same template can be reused for many topics and audiences without rewriting the whole prompt.",
          "Templates can be improved by iteration: changing the persona, the parameters (such as length or level) or the examples inside them.",
        ],
      },
      { kind: "text", text: "Example:" },
      { kind: "text", text: "Worked RCATF prompt:" },
      {
        kind: "note",
        text: "Act as a nutritionist. The client is a vegetarian college athlete who trains every morning. Create a one-week meal plan. Present it as a table with columns Day, Meal and Calories. Use a friendly and motivating tone.",
      },
      { kind: "text", text: "The AI returns a clear 7-day table suited to a vegetarian athlete." },
      { kind: "text", text: "Illustrative template:" },
      {
        kind: "note",
        text: "Act as a patient teacher. Explain {{CONCEPT}} to a {{LEVEL}} student in simple terms, in under {{WORD_LIMIT}} words, with one real-world example. End with one quick question to check understanding.",
      },
      {
        kind: "text",
        text: 'Filled once: CONCEPT = "photosynthesis", LEVEL = "Class 6", WORDLIMIT = "120". Filled again: CONCEPT = "inflation", LEVEL = "first-year B.Tech", WORDLIMIT = "150". The same template gives two well-structured answers without rewriting. Such templates are useful for repeated work like interview preparation or article summaries.',
      },
      {
        kind: "text",
        text: "Result: Prompt engineering, through RCATF and reusable placeholder templates, gives accurate, consistent and efficient AI output with fewer attempts.",
      },
    ],
    keywords: ["Why it matters", "RCATF framework", "Templates with placeholders", "placeholders"],
  },
];
