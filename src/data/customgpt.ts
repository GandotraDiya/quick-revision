import type { Question } from "../types";

export const customgptQuestions: Question[] = [
  {
    id: "cg-f1",
    topicId: "customgpt",
    conceptId: "cg-custom",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Custom GPT definition",
    marks: 2,
    statement: "What is a Custom GPT in ChatGPT?",
    answer: [
      {
        kind: "bullets",
        items: [
          "A Custom GPT is a personalised version of ChatGPT built for one specific purpose.",
          "The creator gives it fixed instructions, a role, and optional knowledge files, so it behaves the same way every time without retyping the instructions.",
          "It can be saved, reused and shared with others.",
        ],
      },
      { kind: "note", text: 'Example: A "Grammar Coach" Custom GPT that always corrects sentences and explains each mistake simply.' },
    ],
    keywords: ["personalised version", "fixed instructions", "same way every time", "saved, reused and shared"],
  },
  {
    id: "cg-f2",
    topicId: "customgpt",
    conceptId: "cg-agent",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Agent Mode definition",
    marks: 2,
    statement: "What is Agent Mode in ChatGPT?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Agent Mode is a ChatGPT feature in which the AI takes actions on the user's behalf to complete a multi-step task, not just reply with text.",
          "It can browse websites, click, fill in details and gather information, often using its own virtual browser or computer, while the user watches.",
          "It asks for the user's permission before important actions like logging in or making a purchase.",
        ],
      },
      {
        kind: "note",
        text: 'Example: "Find three budget hotels in Goa for next weekend and compare their ratings" is carried out step by step by the agent.',
      },
    ],
    keywords: ["takes actions", "multi-step task", "virtual browser", "permission"],
  },
  {
    id: "cg-a1",
    topicId: "customgpt",
    conceptId: "cg-vs",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Custom GPTs vs Agent Mode",
    marks: 5,
    statement: "Describe the difference between ChatGPT's Custom GPTs and Agent Mode.",
    answer: [
      {
        kind: "text",
        text: "Concept: Both features extend what ChatGPT can do, but in different ways. A Custom GPT is a reusable, personalised assistant with fixed instructions and knowledge for one purpose. Agent Mode lets ChatGPT act on your behalf, carrying out multi-step tasks such as browsing websites and filling in details.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Main purpose: Custom GPT = a specialised helper that answers in a set way; Agent Mode = a doer that completes tasks.",
          "How it is set up: a Custom GPT is built once with a name, instructions, conversation starters and optional files; Agent Mode is switched on for a task and given a goal.",
          "Output: Custom GPT mainly gives text replies; Agent Mode performs actions (search, click, fill forms, collect results).",
          "Reuse: Custom GPTs are saved and shared for repeated use; Agent Mode is used per task.",
          "Control: Agent Mode carries out actions on websites and asks permission before sensitive steps; a Custom GPT mostly replies inside the chat and uses only the limited tools its creator has enabled.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          'Custom GPT: "Resume Reviewer" always checks a pasted resume against a fixed checklist.',
          'Agent Mode: "Find three online Python courses for beginners, compare duration and ratings, and list them in a table" — the agent opens websites and builds the table.',
        ],
      },
      { kind: "text", text: "Result: Use a Custom GPT for a repeated, specialised conversation and Agent Mode for multi-step tasks that need actions." },
    ],
    keywords: ["Main purpose", "How it is set up", "Output", "Reuse", "Control"],
  },
  {
    id: "cg-a2",
    topicId: "customgpt",
    conceptId: "cg-build",
    code: "A2",
    classification: "A",
    important: false,
    subtopic: "Building a Custom GPT",
    marks: 5,
    statement: 'Explain the steps to create a Custom GPT called "English Revision Buddy" that helps first-year students revise grammar, with a sample instruction.',
    answer: [
      {
        kind: "text",
        text: "Concept: A Custom GPT is a personalised ChatGPT with fixed instructions and optional knowledge files. Building one means writing clear instructions once, so every student gets the same helpful behaviour without writing long prompts.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Open the GPT builder in ChatGPT and choose to create a new GPT.",
          'Name and description: "English Revision Buddy – helps first-year students revise grammar."',
          "Write instructions: give the role, the tasks, the tone and the rules (for example, explain mistakes simply and never just give answers).",
          'Add conversation starters: such as "Quiz me on tenses" and "Check my paragraph".',
          "Upload knowledge files (optional): for example, the class grammar notes, so answers match the syllabus.",
          "Test and improve: try several questions, fix the instructions if replies are too long or off-topic, then save and share the link with classmates.",
        ],
      },
      { kind: "text", text: "Example: Sample instruction:" },
      {
        kind: "note",
        text: "You are a friendly English teacher for first-year B.Tech students. When a student shares a sentence, point out each grammar mistake, explain the rule in one simple line, and give the corrected sentence. When asked for a quiz, give 5 MCQs one at a time. Keep replies short and encouraging.",
      },
      { kind: "text", text: "For \"She don't like coffee,\" it replies: \"Use 'doesn't' with 'she': She doesn't like coffee.\"" },
      { kind: "text", text: "Result: A reusable grammar helper that behaves consistently for every student." },
    ],
    keywords: ["GPT builder", "Name and description", "Write instructions", "conversation starters", "knowledge files", "Test and improve"],
  },
  {
    id: "cg-a3",
    topicId: "customgpt",
    conceptId: "cg-which",
    code: "A3",
    classification: "A",
    important: true,
    subtopic: "When to use which",
    marks: 5,
    statement:
      "For each task below, justify whether a Custom GPT or Agent Mode is the better choice:\n(a) A reusable assistant that answers students' questions about the college hostel rules.\n(b) Finding three train options from Hyderabad to Bengaluru for next Friday and entering the passenger details on the booking site up to the payment page.\n(c) A quiz master that always gives five MCQs on any topic in the same format.",
    answer: [
      {
        kind: "text",
        text: 'Concept: A Custom GPT is best for a repeated, specialised conversation with fixed instructions or knowledge. Agent Mode is best when the AI must take actions across websites to finish a multi-step task. The key question is: "Do I need answers or actions?"',
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Check whether the task is repeated with the same instructions (points to a Custom GPT).",
          "Check whether the task needs browsing, clicking or filling forms (points to Agent Mode).",
          "Check for sensitive steps such as payment, where the user must stay in control.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "text",
        text: '(a) Hostel rules assistant – Custom GPT. The hostel rule book can be uploaded as a knowledge file, and every student gets consistent answers such as "What is the in-time on weekends?" It is reused daily and needs no actions.',
      },
      {
        kind: "text",
        text: "(b) Train booking – Agent Mode. The task needs browsing a booking website, comparing options and filling in passenger details. The agent does these steps and stops at the payment page to ask the user for confirmation, so the user stays in control of money.",
      },
      {
        kind: "text",
        text: '(c) Quiz master – Custom GPT. The fixed instruction "Always give 5 MCQs with 4 options, one at a time, then show the score" is saved once and reused for any topic.',
      },
      { kind: "text", text: "Result: (a) Custom GPT, (b) Agent Mode, (c) Custom GPT." },
    ],
    keywords: ["answers or actions", "Custom GPT", "Agent Mode", "payment page"],
  },
  {
    id: "cg-a4",
    topicId: "customgpt",
    conceptId: "cg-safe",
    code: "A4",
    classification: "A",
    important: false,
    subtopic: "Safe use of Agent Mode",
    marks: 5,
    statement: "Explain the precautions a user should take while using ChatGPT's Agent Mode to complete online tasks, with an example.",
    answer: [
      {
        kind: "text",
        text: "Concept: Agent Mode can browse, click and fill forms on the user's behalf. Because it acts in the real world, a mistake can cost money or leak private data. The user must stay in control and supervise the agent.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          'Give a clear, limited goal: say exactly what to do and where to stop, for example "stop before payment".',
          "Keep control of sensitive steps: approve logins, purchases and form submissions yourself; do not hand over passwords or OTPs.",
          "Watch the progress: follow what the agent is doing and stop it if it goes to an unknown or suspicious website.",
          "Share minimum personal data: give only the details needed for the task.",
          "Verify results: check prices, dates and details on the final page before confirming anything.",
        ],
      },
      { kind: "text", text: "Example: A student asks:" },
      { kind: "note", text: "Find two laptop bags under ₹1,500 with good ratings on a shopping site, add the better one to the cart, and stop before payment." },
      {
        kind: "text",
        text: "The agent searches, compares and adds one bag to the cart, then pauses. The student checks the product and delivery date and completes the payment personally.",
      },
      { kind: "text", text: "Result: The task is done faster, while the user keeps control of money and private information." },
    ],
    keywords: ["clear, limited goal", "Keep control", "Watch the progress", "minimum personal data", "Verify results"],
  },
  {
    id: "cg-a5",
    topicId: "customgpt",
    conceptId: "cg-build",
    code: "A5",
    classification: "A",
    important: false,
    subtopic: "Designing a placement-cell GPT",
    marks: 10,
    statement:
      "Design a Custom GPT for a college placement cell that helps students prepare for interviews. Give its name, purpose, instructions (as a sample prompt), knowledge files, conversation starters, and explain how you would test and improve it.",
    answer: [
      {
        kind: "text",
        text: "Concept: A Custom GPT packs fixed instructions, knowledge and starter questions into a reusable assistant. For a placement cell, it lets hundreds of students get consistent, college-specific interview help at any time, without each one writing long prompts.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          'Name: "Placement Prep Coach".',
          "Purpose: help final-year and pre-final-year students practise interviews, improve resumes and understand the college placement process.",
        ],
      },
      { kind: "text", text: "Instructions (sample prompt):" },
      {
        kind: "note",
        text: "You are a friendly placement trainer at an engineering college. Help students prepare for campus interviews. Ask one question at a time, wait for the answer, then give feedback on content, clarity and confidence. Use the uploaded placement guide for college rules. If you do not know something about a company, say so instead of guessing. Keep replies short and encouraging.",
      },
      {
        kind: "bullets",
        items: [
          "Knowledge files: the college placement policy, a list of common HR and aptitude questions, and a sample good resume.",
          'Conversation starters: "Take a mock HR interview", "Review my resume", "Explain the placement eligibility rules", "Give me 5 aptitude questions".',
          "Testing: the placement team tries real student questions, checks that answers follow the uploaded policy, and checks that the GPT does not invent company details.",
          'Improving: if replies are too long, add "maximum 100 words"; if feedback is vague, add an example of good feedback to the instructions; save and re-test.',
          "Sharing: share the link with students and collect feedback every month.",
        ],
      },
      {
        kind: "text",
        text: 'Example: A student clicks "Take a mock HR interview". The GPT asks, "Why should we hire you?" The student answers, and the GPT replies: "Good mention of your project. Add one result with a number, and end by linking your skills to the company\'s needs."',
      },
      { kind: "text", text: "Result: A reusable, consistent and college-specific interview coach available to every student." },
    ],
    keywords: ["Placement Prep Coach", "Knowledge files", "Conversation starters", "Testing", "Improving"],
  },
];
