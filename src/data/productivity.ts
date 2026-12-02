import type { Question } from "../types";

export const productivityQuestions: Question[] = [
  {
    id: "pr-f1",
    topicId: "productivity",
    conceptId: "pr-search",
    code: "F1",
    classification: "F",
    important: true,
    subtopic: "Citations in search-enabled tools",
    marks: 2,
    statement: "Why might search-enabled Gen AI tools show citations along with their answers?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Search-enabled Gen AI tools look up live information on the web, and citations show which websites the answer came from.",
          "Citations let users verify the information and check that the source is trustworthy, especially for real-time topics like trending news, local recommendations or stock updates.",
          "They also reduce the risk of trusting a hallucinated answer.",
        ],
      },
      {
        kind: "note",
        text: 'Example: When asked "Today\'s top cricket news", the tool lists links to news websites so the user can open and confirm them.',
      },
    ],
    keywords: ["citations", "verify", "trustworthy", "hallucinated"],
  },
  {
    id: "pr-f2",
    topicId: "productivity",
    conceptId: "pr-deep",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Deep research capability",
    marks: 2,
    statement: "What is the deep research capability in Gen AI tools? Give one example of its use.",
    answer: [
      {
        kind: "bullets",
        items: [
          "Deep research is a capability where the Gen AI tool spends more time (often several minutes) searching many sources, reading them and combining the findings into a detailed, structured report with citations.",
          "It is used for big questions that need many sources, not quick one-line answers.",
        ],
      },
      {
        kind: "note",
        text: 'Example: "Prepare a report on the growth of electric two-wheelers in India over the last five years" gives a multi-section report with sources listed.',
      },
    ],
    keywords: ["several minutes", "many sources", "structured report with citations"],
  },
  {
    id: "pr-f3",
    topicId: "productivity",
    conceptId: "pr-screen-safe",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Screen-sharing precautions",
    marks: 3,
    statement: "List any three precautions a user should take before sharing their screen with a Gen AI tool.",
    answer: [
      {
        kind: "text",
        text: "Screen sharing lets a Gen AI tool see what is on your screen in real time so it can guide you. Because it sees everything visible, privacy matters.",
      },
      {
        kind: "bullets",
        items: [
          "Close private windows: close banking apps, personal chats and email before sharing.",
          "Hide sensitive data: do not show passwords, OTPs, Aadhaar or bank numbers on screen.",
          "Share only what is needed: share a single window instead of the whole screen, and stop sharing once the task is done.",
        ],
      },
      { kind: "note", text: "Example: Before asking for help with a slide, share only the presentation window, not the full desktop." },
    ],
    keywords: ["Close private windows", "Hide sensitive data", "Share only what is needed"],
  },
  {
    id: "pr-a1",
    topicId: "productivity",
    conceptId: "pr-screen",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Screen sharing use cases",
    marks: 5,
    statement:
      "Riya is filling an online internship application form and is stuck on some confusing fields. Her resume, open in another window, also needs a review. Explain how screen sharing with a Gen AI tool can help her in this situation, and name one more practical task screen sharing can help with.",
    answer: [
      {
        kind: "text",
        text: "Concept: Screen sharing lets a Gen AI tool see exactly what is on the user's screen in real time. The user shows the problem instead of describing it, which saves time and avoids confusion.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Riya starts a voice or chat session with a Gen AI tool that supports screen sharing and shares only the browser window with the form.",
          "She asks, \"What should I enter in the 'Expected outcomes' field?\" The AI reads the field and its hints and suggests what kind of answer fits.",
          "The AI also points out mistakes, such as a missing required field or a wrong date format.",
          "Next she shares her resume window and asks for a review. The AI checks layout, spelling and weak points, and suggests stronger action words.",
          "She stops screen sharing when done, keeping private details hidden.",
        ],
      },
      { kind: "text", text: "Example: Riya says:" },
      { kind: "note", text: "Look at my resume on screen. Suggest three improvements to make it stronger for a data-analyst internship." },
      {
        kind: "text",
        text: "The AI replies: \"Add numbers to your project results, move Skills above Hobbies, and replace 'helped with' by 'built'.\"",
      },
      { kind: "text", text: "Another task: getting live help to improve a presentation (or to debug an error message on screen)." },
      { kind: "text", text: "Result: Riya completes the form correctly and submits a better resume in much less time." },
    ],
    keywords: ["real time", "shows the problem", "missing required field", "wrong date format", "stops screen sharing"],
  },
  {
    id: "pr-a2",
    topicId: "productivity",
    conceptId: "pr-voice",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Voice input/output",
    marks: 5,
    statement:
      "A student is nervous about an upcoming campus placement interview and wants to practise answering questions aloud. Explain how voice input/output in a Gen AI tool makes this practice easier than typing, and name one more everyday task where voice input/output helps.",
    answer: [
      {
        kind: "text",
        text: "Concept: Voice input/output lets a user speak to a Gen AI tool and hear it reply aloud. The tool turns speech into text, the model prepares a reply, and the reply is turned back into natural-sounding speech. This makes the interaction feel like a real conversation instead of typing.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "The student opens voice mode and asks the AI to act as an interviewer for a fresher software role.",
          "The AI asks questions aloud, one at a time, like a real interviewer.",
          "The student answers by speaking, so they practise speaking fluency, confidence and thinking on their feet, which typing cannot train.",
          'After each answer, the AI gives spoken feedback on clarity, structure and filler words like "umm".',
          "The student repeats weak answers until they sound confident.",
        ],
      },
      { kind: "text", text: "Example: The student says:" },
      { kind: "note", text: "Act as an HR interviewer. Ask me five common fresher interview questions one by one, and give feedback after each answer." },
      {
        kind: "text",
        text: 'The AI asks, "Tell me about yourself," listens, and replies, "Good start; add one project you are proud of and keep it under one minute."',
      },
      { kind: "text", text: "Another everyday task: practising spoken English conversation (or getting hands-free help while cooking or travelling)." },
      { kind: "text", text: "Result: Voice practice feels like a real interview, so the student builds confidence faster than by typing answers." },
    ],
    keywords: ["speech into text", "spoken feedback", "filler words", "real conversation"],
  },
  {
    id: "pr-a3",
    topicId: "productivity",
    conceptId: "pr-together",
    code: "A3",
    classification: "A",
    important: true,
    subtopic: "Productivity capabilities in a project",
    marks: 15,
    statement:
      'A first-year student has one week to prepare a seminar talk on "Electric Vehicles in India". Discuss in detail how each of the four productivity capabilities of Gen AI tools (search/browsing, deep research, voice input/output and screen sharing) can help at a different stage of this work. For each capability, explain how it works and give the specific use case.',
    answer: [
      {
        kind: "text",
        text: 'Concept: Modern Gen AI tools are not just chat boxes. They offer productivity capabilities that connect the model to the live web, long research, natural speech and the user\'s own screen. Used together, they can take a student from "no idea" to a polished seminar in a week, as long as the student verifies facts and does the thinking.',
      },
      { kind: "text", text: "Steps:" },
      { kind: "text", text: "Search/browsing (Day 1, quick facts):" },
      {
        kind: "bullets",
        items: [
          "How it works: the tool searches the web in real time, reads current pages and answers with citations (links to sources).",
          'Use case: the student asks, "What are the latest government schemes supporting electric vehicles in India?" and opens the cited links to confirm details.',
        ],
      },
      { kind: "text", text: "Deep research (Days 2–3, full background):" },
      {
        kind: "bullets",
        items: [
          "How it works: the tool spends several minutes exploring many sources and combines them into a structured, cited report.",
          'Use case: "Prepare a report on EV adoption in India: growth, charging infrastructure, challenges and future outlook." The report becomes the base for the seminar outline. Perplexity is also useful here for study-focused, cited research.',
        ],
      },
      { kind: "text", text: "Screen sharing (Days 4–5, building slides):" },
      {
        kind: "bullets",
        items: [
          "How it works: the AI sees the user's screen in real time and gives guidance on what it sees.",
          'Use case: the student shares the slide window and asks, "Which slides are too crowded, and how can I make the charging-station chart clearer?"',
        ],
      },
      { kind: "text", text: "Voice input/output (Days 6–7, rehearsal):" },
      {
        kind: "bullets",
        items: [
          "How it works: speech is converted to text, the model replies, and the reply is spoken back aloud, so it feels like a conversation.",
          "Use case: the student rehearses the talk aloud and asks the AI to act as the audience and ask likely questions.",
        ],
      },
      { kind: "text", text: "Example: Final-day rehearsal prompt in voice mode:" },
      {
        kind: "note",
        text: "Act as my seminar audience of first-year engineering students. I will present my 10-minute talk on Electric Vehicles in India. Then ask me three tough questions and tell me which part was unclear.",
      },
      {
        kind: "table",
        headers: ["Day", "Capability", "Output"],
        rows: [
          ["1", "Search/browsing", "Verified current facts"],
          ["2–3", "Deep research", "Cited background report"],
          ["4–5", "Screen sharing", "Clean, clear slides"],
          ["6–7", "Voice I/O", "Confident delivery"],
        ],
      },
      { kind: "text", text: "Throughout, the student checks every figure against the cited sources and writes the talk in their own words." },
      {
        kind: "text",
        text: "Result: Each capability supports a different stage (facts, research, design, rehearsal), so the student delivers a well-researched and confident seminar within one week.",
      },
    ],
    keywords: ["Search/browsing", "Deep research", "Screen sharing", "Voice input/output"],
  },
  {
    id: "pr-a4",
    topicId: "productivity",
    conceptId: "pr-perplexity",
    code: "A4",
    classification: "A",
    important: true,
    subtopic: "Perplexity for study research",
    marks: 5,
    statement: "Explain why Perplexity is described as suited to study-focused research, with an example of a student using it.",
    answer: [
      {
        kind: "text",
        text: "Concept: Perplexity is an AI-powered answer and research tool that searches the web in real time and gives answers with cited sources. It also supports follow-up questions on the same topic, so a student can dig deeper step by step. This makes it well suited to academic study, where checking the source matters.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Real-time search: it looks up current information instead of relying only on old training data.",
          "Citations with every answer: each claim is linked to a source, so the student can open and verify it.",
          'Follow-up questions: the student can ask "explain this simply" or "give an example" without starting over.',
          "Source checking: the student can judge whether a source is reliable (a government site or textbook is better than a random blog).",
        ],
      },
      { kind: "text", text: "Example: A student types:" },
      { kind: "note", text: "What is the greenhouse effect? Explain simply for a first-year student, with sources." },
      {
        kind: "text",
        text: 'Perplexity gives a short answer with numbered citations. The student follows up: "Give two examples of greenhouse gases and their main sources in India." Then the student opens two of the cited links to confirm the facts before writing notes.',
      },
      { kind: "text", text: "Result: Real-time answers, citations and easy follow-ups make Perplexity a reliable starting point for study-focused research." },
    ],
    keywords: ["Real-time search", "Citations with every answer", "Follow-up questions", "Source checking"],
  },
  {
    id: "pr-a5",
    topicId: "productivity",
    conceptId: "pr-vs",
    code: "A5",
    classification: "A",
    important: false,
    subtopic: "Search answer vs deep research",
    marks: 5,
    statement:
      "Compare a normal search-enabled chat answer with a deep research report, and justify which one a student should use for (i) checking today's weather in Hyderabad and (ii) a project on water scarcity in Indian cities.",
    answer: [
      {
        kind: "text",
        text: "Concept: Both features use the web, but at different depths. A search-enabled answer is a quick reply with a few citations. Deep research spends much longer reading many sources and gives a detailed, structured report. Picking the right one saves time.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Time: search answer comes in seconds; deep research can take several minutes.",
          "Depth: search answer is short and focused; deep research is long, with sections and analysis.",
          "Number of sources: search uses a few sources; deep research combines many.",
          "Best use: search suits quick, current facts; deep research suits projects, reports and comparisons.",
          "Common rule: in both cases, open the citations to verify key facts.",
        ],
      },
      {
        kind: "table",
        headers: ["Point", "Search answer", "Deep research"],
        rows: [
          ["Time", "Seconds", "Minutes"],
          ["Length", "Short", "Detailed report"],
          ["Sources", "Few", "Many"],
          ["Use", "Quick facts", "Projects, reports"],
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "text",
        text: '(i) Weather in Hyderabad: use search. "What is today\'s weather in Hyderabad?" needs one current fact, and a quick cited answer is enough.',
      },
      {
        kind: "text",
        text: '(ii) Water-scarcity project: use deep research. "Prepare a report on water scarcity in Indian cities: causes, affected cities, government steps and solutions" needs many sources and a structured report.',
      },
      { kind: "text", text: "Result: Search for quick facts; deep research for detailed, multi-source work." },
    ],
    keywords: ["Time", "Depth", "Number of sources", "Best use", "Common rule"],
  },
  {
    id: "pr-a6",
    topicId: "productivity",
    conceptId: "pr-together",
    code: "A6",
    classification: "A",
    important: false,
    subtopic: "Planning a revision day with Gen AI",
    marks: 10,
    statement:
      "Design a one-day exam-revision plan for a first-year student that uses at least three productivity capabilities of Gen AI tools. Justify why each capability is used at that point in the day.",
    answer: [
      {
        kind: "text",
        text: "Concept: Productivity capabilities such as search/browsing, Perplexity-style study research, voice input/output and screen sharing can make revision faster and more active. A good plan uses each capability where it fits best, while the student still does the learning and checks facts.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Morning – clear doubts with cited search (9:00–11:00): the student asks a search-enabled tool or Perplexity about concepts they are unsure of. Justification: citations let the student verify answers from reliable sources, which is important before an exam.",
          "Late morning – summary notes (11:00–1:00): the student pastes their own class notes and asks for short revision points. Justification: summarising saves time, and since the input is the student's own notes, the content matches the syllabus.",
          "Afternoon – screen-sharing help (2:00–4:00): while solving past papers on screen, the student shares the window and asks for hints when stuck. Justification: the AI sees the exact question, so the help is precise; the student asks for hints, not full answers, to keep learning.",
          "Evening – voice quiz (5:00–6:00): the student uses voice mode for an oral quiz. Justification: answering aloud is active recall, which builds memory better than rereading, and voice makes it hands-free and quick.",
          "Night – review (8:00–9:00): the student lists weak topics from the day and plans the next day.",
        ],
      },
      { kind: "text", text: "Example: Evening voice-mode prompt:" },
      {
        kind: "note",
        text: "Act as my Physics teacher. Ask me 10 short questions on Units 1 and 2, one at a time. After each answer, tell me if I am right and explain briefly if I am wrong.",
      },
      {
        kind: "table",
        headers: ["Time", "Capability", "Purpose"],
        rows: [
          ["Morning", "Search / Perplexity", "Clear doubts with sources"],
          ["Afternoon", "Screen sharing", "Hints on past papers"],
          ["Evening", "Voice I/O", "Oral quiz, active recall"],
        ],
      },
      {
        kind: "text",
        text: "Result: A balanced revision day where each Gen AI capability supports a different learning activity, leading to faster and more confident preparation.",
      },
    ],
    keywords: ["Morning", "Afternoon", "Evening", "Justification", "active recall"],
  },
];
