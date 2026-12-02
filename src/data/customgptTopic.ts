import type { Question, Topic } from "../types";
import { customgptQuestions } from "./customgpt";

const EXAMPLE = { heading: "Example", panel: "Example" };
const PROMPT = { heading: "Example prompt", panel: "Prompt" };

export const customgptTopics: Topic[] = [
  {
    id: "customgpt",
    title: "Custom GPTs and Agent Mode",
    summary: "A Custom GPT is a reusable helper that answers in a set way. Agent Mode is a doer that takes actions. Learn to build one, pick the right one, and stay in control.",
    counts: { total: 7, foundational: 2, applied: 5, important: 2 },
    concepts: [
      {
        id: "cg-custom",
        title: "Custom GPT",
        summary: "A personalised ChatGPT for one purpose. The instructions are given once, so it behaves the same way every time.",
        demo: "cg-custom",
        definition: {
          term: "Custom GPT",
          text: "A Custom GPT is a personalised version of ChatGPT built for one specific purpose. The creator gives it fixed instructions, a role, and optional knowledge files, so it behaves the same way every time without retyping the instructions.",
        },
        memory: [
          "Built for one specific purpose.",
          "The creator gives fixed instructions, a role and optional knowledge files.",
          "It behaves the same way every time, without retyping the instructions.",
          "It can be saved, reused and shared with others.",
          'Example: a "Grammar Coach" that always corrects sentences and explains each mistake simply.',
        ],
        syntax: "Name:          Grammar Coach\nInstructions:  always correct the sentence and explain each mistake simply\nYou type:      only the sentence, every time",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Normal chat versus Custom GPT",
            headers: ["", "Normal chat", "Custom GPT"],
            rows: [
              ["Instructions", "Retyped every time", "Fixed, given once by the creator"],
              ["Behaviour", "Depends on what you type each time", "The same way every time"],
              ["Reuse", "Start again in each chat", "Saved, reused and shared with others"],
            ],
            memory: "Write the instructions once; reuse them every time.",
          },
        ],
        questionIds: ["cg-f1"],
        alsoShowQuestionIds: ["cg-a2", "cg-a5"],
        searchTerms: ["Custom GPT", "Grammar Coach", "personalised ChatGPT", "fixed instructions"],
      },
      {
        id: "cg-agent",
        title: "Agent Mode",
        summary: "The AI takes actions for you to finish a multi-step task, and asks permission before important steps.",
        demo: "cg-agent",
        definition: {
          term: "Agent Mode",
          text: "Agent Mode is a ChatGPT feature in which the AI takes actions on the user's behalf to complete a multi-step task, not just reply with text.",
        },
        memory: [
          "It acts, not just replies with text.",
          "It can browse websites, click, fill in details and gather information.",
          "It often uses its own virtual browser or computer, while the user watches.",
          "It asks permission before important actions like logging in or making a purchase.",
          'Example: "Find three budget hotels in Goa for next weekend and compare their ratings."',
        ],
        syntax: "Find three budget hotels in Goa for next weekend and compare their ratings",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "What Agent Mode does",
            headers: ["Action", "What it means"],
            rows: [
              ["Browse websites", "Opens pages in its own virtual browser"],
              ["Click and fill in details", "Works through the steps of a task for you"],
              ["Gather information", "Collects results, such as hotel ratings, to compare"],
              ["Ask permission", "Before important actions like logging in or making a purchase"],
            ],
            memory: "Browse, click, fill, gather, and ask before anything important.",
          },
        ],
        questionIds: ["cg-f2"],
        alsoShowQuestionIds: ["cg-a4"],
        searchTerms: ["Agent Mode", "virtual browser", "multi-step task", "Goa hotels", "permission"],
      },
      {
        id: "cg-vs",
        title: "Custom GPTs vs Agent Mode",
        summary: "A Custom GPT is a specialised helper that answers. Agent Mode is a doer that completes tasks.",
        demo: "cg-vs",
        definition: {
          term: "Custom GPT versus Agent Mode",
          text: "A Custom GPT is a reusable, personalised assistant with fixed instructions and knowledge for one purpose. Agent Mode lets ChatGPT act on your behalf, carrying out multi-step tasks such as browsing websites and filling in details.",
        },
        memory: [
          "Five points: main purpose, set-up, output, reuse, control.",
          'Custom GPT example: "Resume Reviewer" checks a resume against a fixed checklist.',
          "Agent Mode example: find three Python courses, compare them and list them in a table.",
          "Custom GPT for a repeated, specialised conversation; Agent Mode for multi-step tasks that need actions.",
        ],
        syntax: 'Custom GPT:  "Resume Reviewer" → a text reply against a fixed checklist\nAgent Mode:  "Find three online Python courses for beginners…"\n             → opens websites and builds a table',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Custom GPT versus Agent Mode",
            headers: ["Point", "Custom GPT", "Agent Mode"],
            rows: [
              ["Main purpose", "A specialised helper that answers in a set way", "A doer that completes tasks"],
              ["Set-up", "Built once with a name, instructions, conversation starters and optional files", "Switched on for a task and given a goal"],
              ["Output", "Mainly text replies", "Actions: search, click, fill forms, collect results"],
              ["Reuse", "Saved and shared for repeated use", "Used per task"],
              ["Control", "Mostly replies inside the chat; uses only the tools its creator enabled", "Acts on websites and asks permission before sensitive steps"],
            ],
            memory: "Custom GPT answers. Agent Mode acts.",
          },
        ],
        questionIds: ["cg-a1"],
        searchTerms: ["difference", "Resume Reviewer", "Python courses", "answers vs actions"],
      },
      {
        id: "cg-build",
        title: "Building a Custom GPT",
        summary: "Write clear instructions once, add starters and files, then test and improve.",
        demo: "cg-build",
        definition: {
          term: "Building a Custom GPT",
          text: "Building a Custom GPT means writing clear instructions once, so every student gets the same helpful behaviour without writing long prompts.",
          syntax: "name → instructions → starters → files → test → share",
        },
        memory: [
          "Open the GPT builder and create a new GPT.",
          "Give a name and description.",
          "Instructions: the role, the tasks, the tone and the rules.",
          'Conversation starters, such as "Quiz me on tenses".',
          "Knowledge files (optional), such as class notes, so answers match the syllabus.",
          'Test and improve: if replies are too long, add "maximum 100 words"; then save and share.',
        ],
        syntax:
          "You are a friendly English teacher for first-year B.Tech students. When a student shares a sentence, point out each grammar mistake, explain the rule in one simple line, and give the corrected sentence. When asked for a quiz, give 5 MCQs one at a time. Keep replies short and encouraging.",
        syntaxLabel: { heading: "Sample instruction", panel: "Instructions" },
        comparisons: [
          {
            title: "Two Custom GPTs, part by part",
            headers: ["Part", "English Revision Buddy", "Placement Prep Coach"],
            rows: [
              ["Purpose", "Helps first-year students revise grammar", "Helps students practise interviews, improve resumes and understand the placement process"],
              ["Instructions", "A friendly English teacher: point out mistakes, explain the rule, give the corrected sentence", "A friendly placement trainer: one question at a time, then feedback on content, clarity and confidence"],
              ["Conversation starters", '"Quiz me on tenses", "Check my paragraph"', '"Take a mock HR interview", "Review my resume"'],
              ["Knowledge files", "Class grammar notes", "Placement policy, common HR and aptitude questions, a sample good resume"],
              ["Test and improve", "Fix the instructions if replies are too long or off-topic", "Check answers follow the policy and do not invent company details"],
            ],
            memory: "Name, instructions, starters, files, then test before you share.",
          },
        ],
        questionIds: ["cg-a2", "cg-a5"],
        searchTerms: ["GPT builder", "English Revision Buddy", "Placement Prep Coach", "conversation starters", "knowledge files"],
      },
      {
        id: "cg-which",
        title: "When to use which",
        summary: 'Ask one question: "Do I need answers or actions?"',
        demo: "cg-which",
        definition: {
          term: "Choosing between them",
          text: "A Custom GPT is best for a repeated, specialised conversation with fixed instructions or knowledge. Agent Mode is best when the AI must take actions across websites to finish a multi-step task.",
        },
        memory: [
          'The key question: "Do I need answers or actions?"',
          "Repeated with the same instructions: Custom GPT.",
          "Needs browsing, clicking or filling forms: Agent Mode.",
          "Sensitive steps such as payment: the user must stay in control.",
          "Hostel rules: Custom GPT. Train booking: Agent Mode. Quiz master: Custom GPT.",
        ],
        syntax: "Answers  → Custom GPT  (hostel rules, quiz master)\nActions  → Agent Mode  (train booking, stops at the payment page)",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "The three tasks",
            headers: ["Task", "Better choice", "Reason"],
            rows: [
              ["(a) Hostel rules assistant", "Custom GPT", "Rule book as a knowledge file; consistent answers; reused daily; no actions"],
              ["(b) Train booking", "Agent Mode", "Browses, compares and fills passenger details; stops at the payment page"],
              ["(c) Quiz master", "Custom GPT", "A fixed instruction saved once and reused for any topic"],
            ],
            memory: "Answers or actions?",
          },
        ],
        questionIds: ["cg-a3"],
        searchTerms: ["when to use", "hostel rules", "train booking", "quiz master", "answers or actions"],
      },
      {
        id: "cg-safe",
        title: "Safe use of Agent Mode",
        summary: "The agent acts in the real world, so stay in control and supervise it.",
        demo: "cg-safe",
        definition: {
          term: "Safe use of Agent Mode",
          text: "Because Agent Mode acts in the real world, a mistake can cost money or leak private data. The user must stay in control and supervise the agent.",
        },
        memory: [
          'Give a clear, limited goal, for example "stop before payment".',
          "Approve logins, purchases and form submissions yourself.",
          "Never hand over passwords or OTPs.",
          "Watch the progress; stop it on an unknown or suspicious website.",
          "Share minimum personal data, and verify prices, dates and details before confirming.",
        ],
        syntax: "Find two laptop bags under ₹1,500 with good ratings on a shopping site, add the better one to the cart, and stop before payment.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Five precautions",
            headers: ["Precaution", "What to do"],
            rows: [
              ["Clear, limited goal", 'Say exactly what to do and where to stop, for example "stop before payment"'],
              ["Keep control of sensitive steps", "Approve logins, purchases and form submissions yourself; do not hand over passwords or OTPs"],
              ["Watch the progress", "Stop the agent if it goes to an unknown or suspicious website"],
              ["Minimum personal data", "Give only the details needed for the task"],
              ["Verify results", "Check prices, dates and details on the final page before confirming"],
            ],
            memory: "Goal, control, watch, minimum data, verify.",
          },
        ],
        questionIds: ["cg-a4"],
        searchTerms: ["safe use", "stop before payment", "OTP", "suspicious website", "laptop bags"],
      },
    ],
    revision: [
      { label: "Custom GPT", text: "Personalised ChatGPT for one purpose: fixed instructions, a role, optional files. Saved, reused, shared.", conceptId: "cg-custom" },
      { label: "Agent Mode", text: "Takes actions to finish a multi-step task. Asks permission before logging in or buying.", conceptId: "cg-agent" },
      { label: "The difference", text: "Purpose, set-up, output, reuse, control. Custom GPT answers; Agent Mode acts.", conceptId: "cg-vs" },
      { label: "Building", text: "Name, instructions (role, tasks, tone, rules), starters, files, then test and improve.", conceptId: "cg-build" },
      { label: "Which one?", text: '"Do I need answers or actions?" Hostel rules and quiz master: Custom GPT. Train booking: Agent Mode.', conceptId: "cg-which" },
      { label: "Safe agent", text: "Clear goal, approve sensitive steps, no OTPs, watch it, verify before paying.", conceptId: "cg-safe" },
    ],
    quickCheck: [
      {
        id: "cg-q1",
        prompt: "A Custom GPT is…",
        options: ["A personalised ChatGPT built for one specific purpose", "A website that books trains", "A type of virus", "A search engine"],
        answer: 0,
        explanation: "It has fixed instructions, a role and optional knowledge files, so it behaves the same way every time.",
      },
      {
        id: "cg-q2",
        prompt: "What makes Agent Mode different from a normal chat?",
        options: ["It only gives shorter replies", "It takes actions to complete a multi-step task", "It works without the internet", "It never asks questions"],
        answer: 1,
        explanation: "It can browse websites, click, fill in details and gather information.",
      },
      {
        id: "cg-q3",
        prompt: "Which one is saved and shared for repeated use?",
        options: ["Agent Mode", "A Custom GPT", "Neither", "Both are used once only"],
        answer: 1,
        explanation: "Custom GPTs are saved and shared; Agent Mode is used per task.",
      },
      {
        id: "cg-q4",
        prompt: "Booking a train and entering passenger details needs…",
        options: ["A Custom GPT", "Agent Mode", "A spam filter", "No AI at all"],
        answer: 1,
        explanation: "It needs browsing, comparing and filling forms. The agent stops at the payment page.",
      },
      {
        id: "cg-q5",
        prompt: "In Agent Mode, who should approve a purchase?",
        options: ["The agent, automatically", "The user, personally", "The website", "Nobody"],
        answer: 1,
        explanation: "Keep control of sensitive steps: approve logins, purchases and form submissions yourself.",
      },
      {
        id: "cg-q6",
        prompt: "Why upload class grammar notes to a Custom GPT?",
        options: ["So answers match the syllabus", "To make it slower", "To share your password", "It is required by law"],
        answer: 0,
        explanation: "Knowledge files make the answers match what the class is learning.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(customgptQuestions.map((question) => [question.id, question]));

for (const topic of customgptTopics) {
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
  for (const question of customgptQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
