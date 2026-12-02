import type { Question, Topic } from "../types";
import { genaiQuestions } from "./genai";

const PROMPT = { heading: "Example prompt", panel: "Prompt" };
const IO = { heading: "Example", panel: "Input → output" };

export const genaiTopics: Topic[] = [
  {
    id: "genai",
    title: "Generative AI Fundamentals",
    summary: "What Generative AI is, how it differs from traditional AI, the tools it offers, and how to use it carefully.",
    counts: { total: 9, foundational: 4, applied: 5, important: 4 },
    concepts: [
      {
        id: "genai-what",
        title: "What is Generative AI",
        summary: "Generative AI makes something new from a prompt. It does not just analyse or classify.",
        demo: "genai-what",
        definition: {
          term: "Generative AI",
          text: "Generative AI is a type of artificial intelligence that creates new content such as text, images, audio, video, music or code. It learns patterns from a very large amount of existing data and uses them to produce fresh output from a prompt.",
          syntax: "large data → learned patterns → prompt → new content",
        },
        memory: [
          "Generative means it creates: text, images, audio, video, music or code.",
          "It learns patterns from a very large amount of existing data.",
          "A prompt is the simple instruction you give it.",
          "It does not just analyse or classify existing data; it makes something new.",
          'Example: "Write a four-line poem on the monsoon" gives a brand-new poem in seconds.',
        ],
        syntax: "Prompt:  Write a four-line poem on the monsoon\nOutput:  a brand-new poem, in seconds",
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Analyse versus create",
            headers: ["", "Traditional AI", "Generative AI"],
            rows: [
              ["What it does", "Analyses existing data to classify, predict or decide", "Creates new content"],
              ["What you get", "A label, number or decision", "Text, images, audio, video, music or code"],
              ["Example", 'A spam filter labels an email "spam"', "ChatGPT writes a four-line poem on the monsoon"],
            ],
            memory: "Traditional AI analyses. Generative AI makes something new.",
          },
        ],
        deeper:
          "A5 asks for a full note: the definition, at least five application domains with example tools, pre-trained vs fine-tuned models, and open-source vs closed-source models. The last two have their own concepts in this topic.",
        questionIds: ["genai-f1", "genai-a5"],
        searchTerms: ["generative ai", "gen ai", "prompt", "new content", "definition"],
      },
      {
        id: "genai-traditional",
        title: "Traditional AI",
        summary: "Traditional AI analyses existing data to classify, predict or decide. It does not create.",
        demo: "genai-traditional",
        definition: {
          term: "Traditional AI",
          text: "Traditional AI is AI that analyses existing data to classify, predict or decide something. It works on fixed tasks and does not create new content.",
        },
        memory: [
          'It answers "Is this A or B?" or "What will happen next?"',
          "It works on fixed tasks.",
          "It does not create new content.",
          'Example: a spam filter labels each email "spam" or "not spam". It writes no new email.',
        ],
        syntax: 'Input:   one email\nTask:    classify\nOutput:  "spam" or "not spam"\nNew content created: none',
        syntaxLabel: IO,
        comparisons: [
          {
            title: "What traditional AI answers",
            headers: ["Question it answers", "Kind of task", "Example output"],
            rows: [
              ['"Is this A or B?"', "Classify", '"spam" or "not spam"'],
              ['"What will happen next?"', "Predict", '"95% chance of rain"'],
              ["Should this be flagged?", "Decide", 'A transaction marked "suspicious"'],
            ],
            memory: "Classify, predict, decide. Never create.",
          },
        ],
        questionIds: ["genai-f2"],
        alsoShowQuestionIds: ["genai-a2"],
        searchTerms: ["traditional ai", "classify", "predict", "spam filter"],
      },
      {
        id: "genai-content",
        title: "Content types and example tools",
        summary: "Each kind of content has its own Gen AI tools. One project can use several of them.",
        demo: "genai-content",
        definition: {
          term: "Application domains",
          text: "Generative AI has tools for different application domains: text, image, audio, music, video and code. A single project can combine several of them, with each tool handling one stage of the work.",
        },
        memory: [
          "Text: ChatGPT, Claude, Gemini.",
          "Image: Midjourney, DALL-E.",
          "Audio / voice: ElevenLabs, Murf.",
          "Music: Suno, MusicGen.",
          "Video: Sora, Runway.",
          "Code: GitHub Copilot, Cursor.",
          "Explainer video order: script, visuals, voiceover, music, video clips, then review the facts.",
        ],
        syntax:
          "Act as a science communicator. Write a 3-minute YouTube script for school students on saving water at home. Give 3 practical tips and end with a call to action. Use a friendly tone.",
        syntaxLabel: { heading: "Example prompt", panel: "Prompt · text tool" },
        comparisons: [
          {
            title: "Content types and example tools",
            headers: ["Content type", "What it makes", "Example tools"],
            rows: [
              ["Text", "Essays, emails, summaries", "ChatGPT, Claude, Gemini"],
              ["Image", "Posters, illustrations, logos", "Midjourney, DALL-E"],
              ["Audio / voice", "Voiceovers and speech", "ElevenLabs, Murf"],
              ["Music", "Background tracks", "Suno, MusicGen"],
              ["Video", "Short video clips", "Sora, Runway"],
              ["Code", "Program suggestions and coding help", "GitHub Copilot, Cursor"],
            ],
            memory: "Text, image, audio, music, video, code: one tool for each stage.",
          },
        ],
        questionIds: ["genai-f3", "genai-a3"],
        searchTerms: ["chatgpt", "claude", "gemini", "midjourney", "dall-e", "elevenlabs", "murf", "suno", "runway", "sora", "github copilot", "tools"],
      },
      {
        id: "genai-hallucination",
        title: "AI hallucination",
        summary: "A confident, correct-sounding answer that is actually false or made up.",
        demo: "genai-hallucination",
        definition: {
          term: "AI hallucination",
          text: "An AI hallucination is when a Generative AI tool gives an answer that sounds confident and correct but is actually false or made up.",
        },
        memory: [
          'Why it happens: the model predicts likely-sounding words. It does not truly "know" or check facts.',
          "Always verify important facts from trusted sources.",
          "Be extra careful with references and statistics.",
          "If a source cannot be found, do not use it.",
          "Example: a chatbot gives a book title and author, but no such book exists.",
        ],
        syntax:
          "Chatbot:  Reference: <book title> by <author>\nCheck:    textbook · official website · sources the tool cites\nResult:   no such book exists → do not use it",
        syntaxLabel: { heading: "Check before you use", panel: "Verify" },
        comparisons: [
          {
            title: "Hallucinated answer versus verified answer",
            headers: ["", "Hallucinated answer", "Verified answer"],
            rows: [
              ["How it sounds", "Confident and correct", "Confident and correct"],
              ["Is it true?", "False or made up", "Checked against trusted sources"],
              ["Why", 'The model predicts likely-sounding words; it does not "know"', "A person cross-checked it"],
              ["What to do", "If a source cannot be found, do not use it", "Safe to use"],
            ],
            memory: "Sounding right is not the same as being right. Verify.",
          },
        ],
        questionIds: ["genai-f4"],
        alsoShowQuestionIds: ["genai-a4"],
        searchTerms: ["hallucination", "made up", "false", "verify", "fact-check"],
      },
      {
        id: "genai-disruption",
        title: "Disruption of traditional workflows",
        summary: "Work that needed several specialists and days can now start as a first draft in minutes.",
        demo: "genai-disruption",
        definition: {
          term: "Workflow disruption",
          text: "A traditional content-creation workflow depends on skilled specialists and takes days or weeks. Generative AI disrupts this because a single person can produce comparable first drafts in seconds or minutes from simple prompts.",
        },
        memory: [
          "Traditional: designer, video editor and voice artist, each briefed and working separately.",
          "Drafts go back and forth for changes, so it takes several days.",
          "Gen AI: an image tool, a video tool and a voice tool, used by one person.",
          "Changes: edit the prompt and regenerate. Do not restart the work.",
          "A human still reviews for quality, accuracy and branding.",
          "Saves time, money and effort.",
        ],
        syntax:
          'Create a bright, futuristic poster for "TechNova 2026", a college tech fest on 15 November, with circuit patterns and bold title text.',
        syntaxLabel: { heading: "Example prompt", panel: "Prompt · image tool" },
        comparisons: [
          {
            title: "Traditional workflow versus Gen AI workflow",
            headers: ["", "Traditional workflow", "Gen AI workflow"],
            rows: [
              ["Who does it", "Skilled specialists: designer, video editor, voice artist", "A single person using prompts"],
              ["Time", "Several days, or weeks", "Seconds or minutes for a first draft"],
              ["Changes", "Drafts sent back to each specialist", "Edit the prompt and regenerate"],
              ["Review", "Specialists send drafts for approval", "A human still reviews quality, accuracy and branding"],
            ],
            memory: "Specialists and days become one person and minutes, but a human still checks.",
          },
        ],
        questionIds: ["genai-a1"],
        searchTerms: ["workflow", "disruption", "specialists", "tech fest", "poster", "voiceover"],
      },
      {
        id: "genai-vs",
        title: "Generative AI vs traditional AI",
        summary: "Traditional AI decides about data. Generative AI produces new content.",
        demo: "genai-vs",
        definition: {
          term: "Generative vs traditional AI",
          text: "Traditional AI analyses existing data to classify or predict, while Generative AI creates new content. Knowing the difference helps us choose the right tool for a task.",
        },
        memory: [
          "Four points: job, output, input, scope.",
          "Job: analyse / predict versus create new content.",
          "Output: label or score versus text, image, audio.",
          "Input: structured data versus a prompt in plain language.",
          "Scope: one narrow task versus many tasks with the same model.",
        ],
        syntax:
          'Traditional AI\n  Input:   a bank transaction (structured data)\n  Output:  "suspicious"\n\nGenerative AI\n  Input:   "Write a 100-word paragraph on the uses of solar energy"\n  Output:  a new paragraph',
        syntaxLabel: IO,
        comparisons: [
          {
            title: "Traditional AI versus Generative AI",
            headers: ["Point", "Traditional AI", "Generative AI"],
            rows: [
              ["Job", "Analyse / predict", "Create new content"],
              ["Output", "Label or score", "Text, image, audio"],
              ["Input", "Structured data", "Prompt in plain language"],
              ["Scope", "One narrow task", "Many tasks"],
              ["Example", 'A fraud-detection system marks a transaction "suspicious"', "A chatbot writes a 100-word paragraph on solar energy"],
            ],
            memory: "Job, output, input, scope. Traditional decides; generative creates.",
          },
        ],
        questionIds: ["genai-a2"],
        searchTerms: ["generative vs traditional", "difference", "structured data", "narrow task", "fraud detection"],
      },
      {
        id: "genai-responsible",
        title: "Responsible use of Gen AI",
        summary: "Check facts, protect private data, follow college rules, and do your own thinking.",
        demo: "genai-responsible",
        definition: {
          term: "Responsible use",
          text: "Responsible use means checking facts, protecting private data and doing our own thinking, because Generative AI can hallucinate and whatever we type may be stored by the provider.",
        },
        memory: [
          "Helper, not a replacement: understand, brainstorm, outline, then write in your own words.",
          "Verify every number, date, name and quote with a textbook, an official website or the cited sources.",
          "Watch for hallucinations in references and statistics.",
          "Never type phone numbers, passwords, Aadhaar numbers or other people's private information.",
          "Check whether AI use is allowed, and mention it honestly if required.",
        ],
        syntax:
          "Assignment: Renewable energy in India\n1. Use AI to understand, brainstorm and outline\n2. Check every figure on an official website\n3. Leave personal details out of the prompt\n4. Write the final work in your own words\n5. Mention AI use if required",
        syntaxLabel: { heading: "Example", panel: "Responsible steps" },
        comparisons: [
          {
            title: "Responsible versus careless use",
            headers: ["", "Responsible use", "Careless use"],
            rows: [
              ["Role of AI", "A helper to understand, brainstorm and outline", "A replacement that writes the final work"],
              ["Facts", "Every number, date, name and quote is cross-checked", "Figures are copied without checking"],
              ["References", "A source that cannot be found is not used", "Made-up references end up in the work"],
              ["Privacy", "No phone numbers, passwords or Aadhaar numbers typed", "Personal details typed into the prompt"],
              ["College rules", "AI use checked and mentioned honestly", "Rules ignored"],
            ],
            memory: "Helper, verify, watch, protect, follow.",
          },
        ],
        questionIds: ["genai-a4"],
        searchTerms: ["responsible", "privacy", "fact-checking", "assignment", "aadhaar", "college rules"],
      },
      {
        id: "genai-models",
        title: "Pre-trained vs fine-tuned models",
        summary: "A pre-trained model is general. A fine-tuned model is trained further to be an expert in one area.",
        demo: "genai-models",
        definition: {
          term: "Pre-trained and fine-tuned models",
          text: "A pre-trained model is trained on broad, general data and is ready to use for many everyday tasks. A fine-tuned model takes a pre-trained model and trains it further on domain-specific data, so it becomes an expert in a narrow task or industry.",
        },
        memory: [
          "Pre-trained: broad, general data. Ready for many everyday tasks.",
          "Fine-tuned: starts from a pre-trained model, then more training on domain-specific data.",
          "Fine-tuned becomes an expert in a narrow task or industry.",
          "Exam Helper: start with a pre-trained model for general questions; fine-tune on notes and past papers to match the syllabus.",
        ],
        syntax:
          "Pre-trained:  Gemini\n              → answers general questions immediately\n\nFine-tuned:   Llama + college notes + past papers\n              → answers match the syllabus",
        syntaxLabel: { heading: "Example", panel: "Exam Helper chatbot" },
        comparisons: [
          {
            title: "Pre-trained versus fine-tuned",
            headers: ["", "Pre-trained", "Fine-tuned"],
            rows: [
              ["Trained on", "Broad, general data", "A pre-trained model, trained further on domain-specific data"],
              ["Good at", "Many everyday tasks", "A narrow task or industry"],
              ["Exam Helper example", "Gemini answers general questions immediately", "Llama trained on the college's notes and past papers"],
            ],
            memory: "Pre-trained is general. Fine-tuned is the expert.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["genai-a5"],
        searchTerms: ["pre-trained", "fine-tuned", "fine-tuning", "domain-specific"],
      },
      {
        id: "genai-open",
        title: "Open-source vs closed-source models",
        summary: "Open-source models can be downloaded and run yourself. Closed-source models are used through the company's service.",
        demo: "genai-open",
        definition: {
          term: "Open-source and closed-source models",
          text: "An open-source model's files can be downloaded, so it can run on your own computers. A closed-source model is used through the company's app or service, and your data goes to the provider's servers.",
        },
        memory: [
          "Open-source examples: Llama, Mistral.",
          "Closed-source examples: GPT-4, Claude, Gemini.",
          "Open: usually free, private, highly customisable, community support, needs technical effort.",
          "Closed: usually paid, data goes to the provider, limited customisation, official support, easy to start.",
          "The choice depends on the task, privacy needs and technical skills available.",
        ],
        syntax:
          "Open-source    Llama, Mistral\n  data path:   college app → college server\n\nClosed-source  GPT-4, Claude, Gemini\n  data path:   college app → provider's server",
        syntaxLabel: { heading: "Example", panel: "Where the data goes" },
        comparisons: [
          {
            title: "Open-source versus closed-source",
            headers: ["Point", "Open-source", "Closed-source"],
            rows: [
              ["Examples", "Llama, Mistral", "GPT-4, Claude, Gemini"],
              ["Access", "Model files can be downloaded", "Used through the company's app or service"],
              ["Cost", "Usually free to use", "Usually paid plans"],
              ["Privacy", "Can run on own computers", "Data goes to the provider's servers"],
              ["Customisation", "Highly customisable", "Limited"],
              ["Support", "Community support", "Official company support"],
              ["Setup", "Needs technical effort", "Easy to start"],
            ],
            memory: "Open: control and privacy, more effort. Closed: easy start, less control.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["genai-a5"],
        searchTerms: ["open-source", "closed-source", "llama", "mistral", "gpt-4", "privacy"],
      },
    ],
    revision: [
      { label: "Gen AI", text: "Creates new text, images, audio, video, music or code from a prompt, using patterns learned from large data.", conceptId: "genai-what" },
      { label: "Traditional AI", text: "Analyses existing data to classify, predict or decide. Example: a spam filter.", conceptId: "genai-traditional" },
      { label: "Tools", text: "Text ChatGPT · Image Midjourney · Audio ElevenLabs · Music Suno · Video Runway · Code GitHub Copilot.", conceptId: "genai-content" },
      { label: "Hallucination", text: "Sounds confident and correct but is false or made up. Verify from trusted sources.", conceptId: "genai-hallucination" },
      { label: "Disruption", text: "Specialists and days become one person and minutes. Edit the prompt to change. A human still reviews.", conceptId: "genai-disruption" },
      { label: "Four points", text: "Job, output, input, scope. Traditional decides about data; generative produces new content.", conceptId: "genai-vs" },
      { label: "Responsible", text: "Helper not replacement, verify facts, watch for hallucinations, protect privacy, follow college rules.", conceptId: "genai-responsible" },
      { label: "Models", text: "Pre-trained is broad and general. Fine-tuned is trained further on domain data to become an expert.", conceptId: "genai-models" },
      { label: "Open vs closed", text: "Open: Llama, Mistral, run on own computers. Closed: GPT-4, Claude, Gemini, used through the company's service.", conceptId: "genai-open" },
    ],
    quickCheck: [
      {
        id: "genai-q1",
        prompt: "What does Generative AI do that traditional AI does not?",
        options: ["Labels data", "Creates new content", "Predicts the next value", "Sorts records"],
        answer: 1,
        explanation: "Generative AI creates new content. Traditional AI analyses existing data to classify, predict or decide.",
      },
      {
        id: "genai-q2",
        prompt: 'An email spam filter labels each email "spam" or "not spam". Which kind of AI is this?',
        options: ["Generative AI", "Traditional AI", "A fine-tuned image model", "An AI hallucination"],
        answer: 1,
        explanation: "It classifies existing data and writes no new email, so it is traditional AI.",
      },
      {
        id: "genai-q3",
        prompt: "A chatbot gives a book title and author for a reference, but no such book exists. This is:",
        options: ["Fine-tuning", "A prompt", "An AI hallucination", "Traditional AI"],
        answer: 2,
        explanation: "A confident answer that is false or made up is an AI hallucination.",
      },
      {
        id: "genai-q4",
        prompt: "Which tool is an example of a Generative AI voice tool?",
        options: ["GitHub Copilot", "Midjourney", "ElevenLabs", "Suno"],
        answer: 2,
        explanation: "ElevenLabs and Murf are audio / voice tools. Copilot is code, Midjourney is image, Suno is music.",
      },
      {
        id: "genai-q5",
        prompt: "A model trained further on a college's notes and past papers becomes:",
        options: ["A pre-trained model", "A fine-tuned model", "A closed-source model", "A traditional AI model"],
        answer: 1,
        explanation: "Training a pre-trained model further on domain-specific data makes it a fine-tuned model.",
      },
      {
        id: "genai-q6",
        prompt: "A college wants student data to stay on its own servers. Which model fits?",
        options: ["A closed-source model such as GPT-4", "An open-source model such as Llama", "Any spam filter", "No model can do this"],
        answer: 1,
        explanation: "Open-source model files can be downloaded and run on the college's own computers, so the data stays private.",
      },
      {
        id: "genai-q7",
        prompt: "Which detail should a student never type into a Gen AI tool?",
        options: ["The assignment topic", "An outline request", "An Aadhaar number", "A question about the topic"],
        answer: 2,
        explanation: "Protect privacy: never type phone numbers, passwords, Aadhaar numbers or other people's private information.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(genaiQuestions.map((question) => [question.id, question]));

for (const topic of genaiTopics) {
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
  for (const question of genaiQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
