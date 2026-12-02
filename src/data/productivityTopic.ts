import type { Question, Topic } from "../types";
import { productivityQuestions } from "./productivity";

const EXAMPLE = { heading: "Example", panel: "Example" };
const PROMPT = { heading: "Example prompt", panel: "Prompt" };

export const productivityTopics: Topic[] = [
  {
    id: "productivity",
    title: "AI Tools for Productivity",
    summary: "Search with citations, deep research, Perplexity, screen sharing and voice: what each capability does and when to use it.",
    counts: { total: 9, foundational: 3, applied: 6, important: 5 },
    concepts: [
      {
        id: "pr-search",
        title: "Search-enabled tools and citations",
        summary: "The tool looks up live information on the web and shows which websites the answer came from.",
        demo: "pr-search",
        definition: {
          term: "Citations",
          text: "Search-enabled Gen AI tools look up live information on the web, and citations show which websites the answer came from.",
          syntax: "question → live web search → answer + [1] [2] links",
        },
        memory: [
          "Citations let you verify the information.",
          "They let you check that the source is trustworthy.",
          "Most useful for real-time topics: trending news, local recommendations, stock updates.",
          "They reduce the risk of trusting a hallucinated answer.",
          'Example: "Today\'s top cricket news" lists links to news websites you can open and confirm.',
        ],
        syntax: "Prompt:   Today's top cricket news\nAnswer:   short summary with [1] [2]\nCheck:    open each link and confirm",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Answer with citations versus without",
            headers: ["", "With citations", "Without citations"],
            rows: [
              ["Can you verify it?", "Yes: open the linked website", "No source to open"],
              ["Is the source trustworthy?", "You can check the website", "You cannot tell"],
              ["Hallucination risk", "Reduced", "Higher: you may trust a made-up answer"],
            ],
            memory: "No citation, no way to check.",
          },
        ],
        questionIds: ["pr-f1"],
        alsoShowQuestionIds: ["pr-a3"],
        searchTerms: ["citations", "search-enabled", "browsing", "live web", "verify"],
      },
      {
        id: "pr-deep",
        title: "Deep research",
        summary: "The tool spends several minutes reading many sources and writes a detailed, structured report with citations.",
        demo: "pr-deep",
        definition: {
          term: "Deep research",
          text: "Deep research is a capability where the Gen AI tool spends more time (often several minutes) searching many sources, reading them and combining the findings into a detailed, structured report with citations.",
        },
        memory: [
          "Takes more time, often several minutes.",
          "Searches many sources, reads them and combines the findings.",
          "Output: a detailed, structured report with citations.",
          "Used for big questions that need many sources, not quick one-line answers.",
        ],
        syntax: "Prepare a report on the growth of electric two-wheelers in India over the last five years",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "What deep research does",
            headers: ["Stage", "What happens"],
            rows: [
              ["Search", "Searches many sources"],
              ["Read", "Reads them, often for several minutes"],
              ["Combine", "Combines the findings"],
              ["Report", "Gives a detailed, structured report with citations"],
            ],
            memory: "Search many, read, combine, report.",
          },
        ],
        questionIds: ["pr-f2"],
        alsoShowQuestionIds: ["pr-a3"],
        searchTerms: ["deep research", "report", "many sources", "electric two-wheelers"],
      },
      {
        id: "pr-vs",
        title: "Search answer vs deep research",
        summary: "Both use the web, at different depths. Pick the right one and save time.",
        demo: "pr-vs",
        definition: {
          term: "Search answer versus deep research",
          text: "A search-enabled answer is a quick reply with a few citations. Deep research spends much longer reading many sources and gives a detailed, structured report.",
        },
        memory: [
          "Search: seconds, short, few sources, quick current facts.",
          "Deep research: minutes, detailed report, many sources, projects and reports.",
          "Weather in Hyderabad today: search.",
          "Water scarcity in Indian cities project: deep research.",
          "In both cases, open the citations to verify key facts.",
        ],
        syntax: '(i)  "What is today\'s weather in Hyderabad?"            → search\n(ii) "Prepare a report on water scarcity in Indian cities" → deep research',
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Search answer versus deep research",
            headers: ["Point", "Search answer", "Deep research"],
            rows: [
              ["Time", "Seconds", "Minutes"],
              ["Length", "Short", "Detailed report"],
              ["Sources", "Few", "Many"],
              ["Use", "Quick facts", "Projects, reports"],
            ],
            memory: "Search for quick facts; deep research for detailed, multi-source work.",
          },
        ],
        questionIds: ["pr-a5"],
        searchTerms: ["search vs deep research", "weather in Hyderabad", "water scarcity", "seconds", "minutes"],
      },
      {
        id: "pr-perplexity",
        title: "Perplexity for study research",
        summary: "Real-time answers with cited sources and easy follow-ups make it a good starting point for study.",
        demo: "pr-perplexity",
        definition: {
          term: "Perplexity",
          text: "Perplexity is an AI-powered answer and research tool that searches the web in real time and gives answers with cited sources. It also supports follow-up questions on the same topic, so a student can dig deeper step by step.",
        },
        memory: [
          "Real-time search, not only old training data.",
          "Citations with every answer: open and verify each claim.",
          'Follow-up questions: "explain this simply" or "give an example" without starting over.',
          "Source checking: a government site or textbook is better than a random blog.",
        ],
        syntax: "What is the greenhouse effect? Explain simply for a first-year student, with sources.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Why Perplexity suits study",
            headers: ["Feature", "Why it helps a student"],
            rows: [
              ["Real-time search", "Looks up current information instead of relying only on old training data"],
              ["Citations with every answer", "Each claim is linked to a source the student can open and verify"],
              ["Follow-up questions", "Dig deeper step by step without starting over"],
              ["Source checking", "Judge whether a source is reliable"],
            ],
            memory: "Current, cited, follow-up, check the source.",
          },
        ],
        questionIds: ["pr-a4"],
        searchTerms: ["Perplexity", "study research", "greenhouse effect", "follow-up", "reliable source"],
      },
      {
        id: "pr-screen",
        title: "Screen sharing: use cases",
        summary: "Show the problem instead of describing it. The AI sees your screen in real time and guides you.",
        demo: "pr-screen",
        definition: {
          term: "Screen sharing",
          text: "Screen sharing lets a Gen AI tool see exactly what is on the user's screen in real time. The user shows the problem instead of describing it, which saves time and avoids confusion.",
        },
        memory: [
          "Share only the window you need, such as the browser window with the form.",
          "The AI reads fields and hints and suggests what fits.",
          "It points out mistakes: a missing required field, a wrong date format.",
          "Resume review: layout, spelling, weak points and stronger action words.",
          "Stop sharing when done. Other uses: improving a presentation, debugging an error message.",
        ],
        syntax: "Look at my resume on screen. Suggest three improvements to make it stronger for a data-analyst internship.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "What the AI does with Riya's shared screen",
            headers: ["Shared window", "What the AI does"],
            rows: [
              ["Internship form", "Reads the field and its hints and suggests what kind of answer fits"],
              ["Internship form", "Points out a missing required field or a wrong date format"],
              ["Resume", "Checks layout, spelling and weak points; suggests stronger action words"],
            ],
            memory: "Show, don't describe.",
          },
        ],
        questionIds: ["pr-a1"],
        alsoShowQuestionIds: ["pr-a3"],
        searchTerms: ["screen sharing", "internship form", "resume", "Riya", "debug an error"],
      },
      {
        id: "pr-screen-safe",
        title: "Screen sharing: precautions",
        summary: "The AI sees everything visible, so privacy matters before you share.",
        demo: "pr-screen-safe",
        definition: {
          term: "Screen-sharing precautions",
          text: "Screen sharing lets a Gen AI tool see what is on your screen in real time so it can guide you. Because it sees everything visible, privacy matters.",
        },
        memory: [
          "Close private windows: banking apps, personal chats and email.",
          "Hide sensitive data: no passwords, OTPs, Aadhaar or bank numbers on screen.",
          "Share only what is needed: a single window, not the whole screen.",
          "Stop sharing once the task is done.",
        ],
        syntax: "Task:    help with one slide\nClose:   banking app · personal chat · email\nShare:   only the presentation window",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Three precautions",
            headers: ["Precaution", "What to do"],
            rows: [
              ["Close private windows", "Close banking apps, personal chats and email before sharing"],
              ["Hide sensitive data", "Do not show passwords, OTPs, Aadhaar or bank numbers on screen"],
              ["Share only what is needed", "Share a single window instead of the whole screen, and stop sharing once the task is done"],
            ],
            memory: "Close, hide, share one window, stop.",
          },
        ],
        questionIds: ["pr-f3"],
        searchTerms: ["precautions", "privacy", "OTP", "share one window", "close private windows"],
      },
      {
        id: "pr-voice",
        title: "Voice input/output",
        summary: "Speak to the tool and hear it reply aloud. It feels like a real conversation instead of typing.",
        demo: "pr-voice",
        definition: {
          term: "Voice input/output",
          text: "Voice input/output lets a user speak to a Gen AI tool and hear it reply aloud. The tool turns speech into text, the model prepares a reply, and the reply is turned back into natural-sounding speech.",
          syntax: "speech → text → model → speech",
        },
        memory: [
          "Interview practice: the AI asks questions aloud, one at a time.",
          "Speaking trains fluency, confidence and thinking on your feet, which typing cannot train.",
          'Spoken feedback on clarity, structure and filler words like "umm".',
          "Repeat weak answers until they sound confident.",
          "Other uses: spoken English practice, hands-free help while cooking or travelling.",
        ],
        syntax: "Act as an HR interviewer. Ask me five common fresher interview questions one by one, and give feedback after each answer.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Typing versus voice practice",
            headers: ["", "Typing answers", "Voice input/output"],
            rows: [
              ["Feels like", "Typing in a chat box", "A real conversation or interview"],
              ["Trains", "Written answers", "Speaking fluency, confidence and thinking on your feet"],
              ["Feedback", "Read on screen", 'Spoken, including filler words like "umm"'],
            ],
            memory: "To practise speaking, speak.",
          },
        ],
        questionIds: ["pr-a2"],
        alsoShowQuestionIds: ["pr-a3"],
        searchTerms: ["voice", "speech to text", "interview practice", "filler words", "voice mode"],
      },
      {
        id: "pr-together",
        title: "Using capabilities together",
        summary: "Each capability fits a different stage: facts, research, design, rehearsal, or a part of the revision day.",
        demo: "pr-together",
        definition: {
          term: "Productivity capabilities",
          text: "Modern Gen AI tools are not just chat boxes. They offer productivity capabilities that connect the model to the live web, long research, natural speech and the user's own screen.",
        },
        memory: [
          "Seminar week: search Day 1, deep research Days 2–3, screen sharing Days 4–5, voice Days 6–7.",
          "Revision day: search or Perplexity in the morning, screen sharing in the afternoon, a voice quiz in the evening.",
          "Ask for hints, not full answers, to keep learning.",
          "Answering aloud is active recall, which builds memory better than rereading.",
          "Throughout, check every figure against the cited sources and write in your own words.",
        ],
        syntax:
          "Act as my seminar audience of first-year engineering students. I will present my 10-minute talk on Electric Vehicles in India. Then ask me three tough questions and tell me which part was unclear.",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Seminar week",
            headers: ["Day", "Capability", "Output"],
            rows: [
              ["1", "Search/browsing", "Verified current facts"],
              ["2–3", "Deep research", "Cited background report"],
              ["4–5", "Screen sharing", "Clean, clear slides"],
              ["6–7", "Voice I/O", "Confident delivery"],
            ],
            memory: "Facts, research, design, rehearsal.",
          },
          {
            title: "Revision day",
            headers: ["Time", "Capability", "Purpose"],
            rows: [
              ["Morning", "Search / Perplexity", "Clear doubts with sources"],
              ["Afternoon", "Screen sharing", "Hints on past papers"],
              ["Evening", "Voice I/O", "Oral quiz, active recall"],
            ],
            memory: "Doubts with sources, hints on papers, oral quiz.",
          },
        ],
        questionIds: ["pr-a3", "pr-a6"],
        searchTerms: ["seminar", "Electric Vehicles in India", "revision plan", "active recall", "capabilities"],
      },
    ],
    revision: [
      { label: "Citations", text: "Show which websites the answer came from, so you can verify it and avoid hallucinated answers.", conceptId: "pr-search" },
      { label: "Deep research", text: "Several minutes, many sources, a structured report with citations.", conceptId: "pr-deep" },
      { label: "Which one?", text: "Search: seconds, quick facts. Deep research: minutes, projects and reports.", conceptId: "pr-vs" },
      { label: "Perplexity", text: "Real-time search, citations with every answer, follow-ups, source checking.", conceptId: "pr-perplexity" },
      { label: "Screen sharing", text: "Show the problem instead of describing it. The AI spots missing fields and wrong formats.", conceptId: "pr-screen" },
      { label: "Precautions", text: "Close private windows, hide sensitive data, share one window, stop when done.", conceptId: "pr-screen-safe" },
      { label: "Voice", text: "Speech → text → model → speech. Feels like a real conversation; trains speaking.", conceptId: "pr-voice" },
      { label: "Together", text: "Seminar: search, deep research, screen sharing, voice. Revision day: doubts, hints, oral quiz.", conceptId: "pr-together" },
    ],
    quickCheck: [
      {
        id: "pr-q1",
        prompt: "Why do search-enabled tools show citations?",
        options: ["To make the answer longer", "So users can verify the information and its source", "Because they cannot answer without links", "To show adverts"],
        answer: 1,
        explanation: "Citations show which websites the answer came from, so you can verify it and check the source is trustworthy.",
      },
      {
        id: "pr-q2",
        prompt: "Deep research usually takes…",
        options: ["Less than a second", "Several minutes", "Several days", "No time at all"],
        answer: 1,
        explanation: "It spends more time, often several minutes, searching and reading many sources.",
      },
      {
        id: "pr-q3",
        prompt: "Which should you use for today's weather in Hyderabad?",
        options: ["Deep research", "A search answer", "Screen sharing", "Voice output only"],
        answer: 1,
        explanation: "It needs one current fact, so a quick cited search answer is enough.",
      },
      {
        id: "pr-q4",
        prompt: "Which source is more reliable for a study note?",
        options: ["A random blog", "A government site or textbook", "An unnamed social media post", "Any source is equally reliable"],
        answer: 1,
        explanation: "A government site or textbook is better than a random blog.",
      },
      {
        id: "pr-q5",
        prompt: "Before sharing your screen for help with a slide, you should…",
        options: ["Share the full desktop", "Keep your banking app open", "Share only the presentation window", "Show your OTP"],
        answer: 2,
        explanation: "Share only what is needed: a single window instead of the whole screen.",
      },
      {
        id: "pr-q6",
        prompt: "In voice mode, what happens to your speech first?",
        options: ["It is turned into text", "It is deleted", "It is turned into an image", "It is sent to a teacher"],
        answer: 0,
        explanation: "Speech is turned into text, the model replies, and the reply is turned back into speech.",
      },
      {
        id: "pr-q7",
        prompt: "In the seminar week, which capability fits Days 4–5 (building slides)?",
        options: ["Deep research", "Voice I/O", "Screen sharing", "Search/browsing"],
        answer: 2,
        explanation: "The student shares the slide window and asks which slides are too crowded.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(productivityQuestions.map((question) => [question.id, question]));

for (const topic of productivityTopics) {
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
  for (const question of productivityQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
