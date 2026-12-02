import type { Question } from "../types";

export const genaiQuestions: Question[] = [
  {
    id: "genai-f1",
    topicId: "genai",
    conceptId: "genai-what",
    code: "F1",
    classification: "F",
    important: true,
    subtopic: "Definition of Generative AI",
    marks: 2,
    statement: "What is Generative AI?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Generative AI is a type of artificial intelligence that creates new content such as text, images, audio, video, music or code.",
          "It learns patterns from a very large amount of existing data and uses those patterns to produce fresh output from a simple instruction called a prompt.",
          "It does not just analyse or classify existing data; it makes something new.",
        ],
      },
      {
        kind: "note",
        text: 'Example: Asking ChatGPT "Write a four-line poem on the monsoon" gives a brand-new poem in seconds.',
      },
    ],
    keywords: ["creates new content", "patterns", "prompt", "makes something new"],
  },
  {
    id: "genai-f2",
    topicId: "genai",
    conceptId: "genai-traditional",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Traditional AI",
    marks: 2,
    statement: "What is traditional AI? Give one example.",
    answer: [
      {
        kind: "bullets",
        items: [
          "Traditional AI is AI that analyses existing data to classify, predict or decide something. It works on fixed tasks and does not create new content.",
          'It answers questions like "Is this A or B?" or "What will happen next?"',
        ],
      },
      {
        kind: "note",
        text: 'Example: An email spam filter reads each email and labels it as "spam" or "not spam". It does not write any new email.',
      },
    ],
    keywords: ["classify, predict or decide", "fixed tasks", "spam filter"],
  },
  {
    id: "genai-f3",
    topicId: "genai",
    conceptId: "genai-content",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Content types and example tools",
    marks: 2,
    statement: "List any four types of content that Generative AI tools can create, with one example tool for each.",
    answer: [
      { kind: "text", text: "Generative AI tools can create many kinds of content from a prompt. Four types are:" },
      {
        kind: "bullets",
        items: [
          "Text: essays, emails, summaries. Example tool: ChatGPT or Claude.",
          "Image: posters, illustrations, logos. Example tool: Midjourney or DALL-E.",
          "Audio / voice: voiceovers and speech. Example tool: ElevenLabs or Murf.",
          "Code: program suggestions for developers. Example tool: GitHub Copilot.",
        ],
      },
    ],
    keywords: ["Text", "Image", "Audio / voice", "Code"],
  },
  {
    id: "genai-f4",
    topicId: "genai",
    conceptId: "genai-hallucination",
    code: "F4",
    classification: "F",
    important: true,
    subtopic: "AI hallucination",
    marks: 2,
    statement: "What is an AI hallucination?",
    answer: [
      {
        kind: "bullets",
        items: [
          "An AI hallucination is when a Generative AI tool gives an answer that sounds confident and correct but is actually false or made up.",
          'It happens because the model predicts likely-sounding words; it does not truly "know" or check facts.',
          "This is why users must always verify important facts from trusted sources.",
        ],
      },
      {
        kind: "note",
        text: "Example: A chatbot gives a book title and author for a reference, but no such book exists.",
      },
    ],
    keywords: ["false or made up", "predicts likely-sounding words", "verify"],
  },
  {
    id: "genai-a1",
    topicId: "genai",
    conceptId: "genai-disruption",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Disruption of traditional workflows",
    marks: 5,
    statement:
      "A college club needs a poster, a one-minute promo video and a voiceover for its tech fest within two days. Explain how this work would be done in a traditional workflow, and why Generative AI is disrupting that workflow.",
    answer: [
      {
        kind: "text",
        text: "Concept: A traditional content-creation workflow depends on skilled specialists (designers, video editors, voice artists) and takes days or weeks. Generative AI disrupts this because a single person can produce comparable first drafts in seconds or minutes from simple prompts, saving time, money and effort.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Traditional way: the club hires or requests a graphic designer for the poster, a video editor for the promo, and a voice artist with a recording setup for the voiceover.",
          "Each specialist needs a briefing, works separately, and sends drafts back for changes. This usually takes several days.",
          "With Generative AI: an image tool creates poster designs, a video tool creates short clips, and a voice tool turns a written script into a natural voiceover.",
          "Changes are made by simply editing the prompt and regenerating, not by restarting the work.",
          "A human still reviews the output for quality, accuracy and the college's branding.",
        ],
      },
      { kind: "text", text: "Example: A student types this prompt into an image tool:" },
      {
        kind: "note",
        text: 'Create a bright, futuristic poster for "TechNova 2026", a college tech fest on 15 November, with circuit patterns and bold title text.',
      },
      {
        kind: "text",
        text: "Within minutes the club has a poster, a video clip and a voiceover. Result: a two-day deadline that was hard to meet becomes easy, which is why Gen AI is disrupting traditional workflows.",
      },
    ],
    keywords: ["specialists", "single person", "editing the prompt", "human still reviews"],
  },
  {
    id: "genai-a2",
    topicId: "genai",
    conceptId: "genai-vs",
    code: "A2",
    classification: "A",
    important: false,
    subtopic: "Generative vs traditional AI",
    marks: 5,
    statement: "Compare Generative AI and traditional AI using four points of difference, with an example for each type.",
    answer: [
      {
        kind: "text",
        text: "Concept: Traditional AI analyses existing data to classify or predict, while Generative AI creates new content. Knowing the difference helps us choose the right tool for a task.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Main job: Traditional AI classifies, predicts or recommends. Generative AI creates new text, images, audio, video, music or code.",
          'Output: Traditional AI gives a label, number or decision (for example "spam" or "95% chance of rain"). Generative AI gives a full new piece of content.',
          "Input style: Traditional AI usually takes structured data such as numbers or records. Generative AI takes a natural-language prompt.",
          "Flexibility: Traditional AI is built for one narrow task. Generative AI can handle many different tasks with the same model.",
        ],
      },
      {
        kind: "table",
        headers: ["Point", "Traditional AI", "Generative AI"],
        rows: [
          ["Job", "Analyse / predict", "Create new content"],
          ["Output", "Label or score", "Text, image, audio"],
          ["Input", "Structured data", "Prompt in plain language"],
          ["Scope", "One narrow task", "Many tasks"],
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          'Traditional AI: A bank\'s fraud-detection system marks a transaction as "suspicious".',
          'Generative AI: A student asks a chatbot, "Write a 100-word paragraph on the uses of solar energy," and gets a new paragraph.',
        ],
      },
      { kind: "text", text: "Result: Traditional AI decides about data; Generative AI produces new content." },
    ],
    keywords: ["Main job", "Output", "Input style", "Flexibility"],
  },
  {
    id: "genai-a3",
    topicId: "genai",
    conceptId: "genai-content",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Choosing tools across domains",
    marks: 5,
    statement:
      "A student wants to make a three-minute YouTube explainer video on saving water. Explain step by step which types of Generative AI tools (text, image, audio, music, video) the student could use at each stage.",
    answer: [
      {
        kind: "text",
        text: "Concept: Generative AI has tools for different application domains: text, image, audio, music, video and code. A single project can combine several of them, with each tool handling one stage of the work.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Script (text tool): Use ChatGPT, Claude or Gemini to write a simple three-minute script with a hook, three tips and a closing message.",
          "Visuals (image tool): Use an image generator such as Midjourney or DALL-E to create pictures of dripping taps, rain-water harvesting and dry lakes.",
          "Voiceover (audio tool): Paste the script into a voice tool like ElevenLabs or Murf to get a clear narration.",
          "Background music (music tool): Use a music generator such as Suno to create calm background music.",
          "Video clips (video tool): Use a video tool such as Runway to make short animated clips, then join everything together.",
          "Review: Check all facts (for example, water-saving figures) from trusted sources before publishing.",
        ],
      },
      { kind: "text", text: "Example: The text step could use this prompt:" },
      {
        kind: "note",
        text: "Act as a science communicator. Write a 3-minute YouTube script for school students on saving water at home. Give 3 practical tips and end with a call to action. Use a friendly tone.",
      },
      { kind: "text", text: "Result: One student can produce a complete explainer video using five kinds of Gen AI tools." },
    ],
    keywords: ["text tool", "image tool", "audio tool", "music tool", "video tool"],
  },
  {
    id: "genai-a4",
    topicId: "genai",
    conceptId: "genai-responsible",
    code: "A4",
    classification: "A",
    important: false,
    subtopic: "Responsible use of Gen AI",
    marks: 5,
    statement:
      "Explain the steps a student should follow to use Generative AI responsibly while preparing a college assignment, covering fact-checking, hallucination and privacy.",
    answer: [
      {
        kind: "text",
        text: "Concept: Generative AI is helpful but not always correct. It can hallucinate (make up facts), and whatever we type may be stored by the provider. Responsible use means checking facts, protecting private data and doing our own thinking.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Use AI as a helper, not a replacement: use it to understand the topic, brainstorm and outline, and write the final work in your own words.",
          "Verify facts: cross-check every number, date, name and quote with a textbook, an official website or the sources the tool cites.",
          "Watch for hallucinations: be extra careful with references and statistics; if a source cannot be found, do not use it.",
          "Protect privacy: never type personal details such as phone numbers, passwords, Aadhaar numbers or other people's private information.",
          "Follow college rules: check whether AI use is allowed, and mention it honestly if required.",
        ],
      },
      {
        kind: "text",
        text: 'Example: For an assignment on "Renewable energy in India", the chatbot says a certain installed-capacity figure. The student checks the figure on an official government energy website, finds a newer value, and uses the verified number instead.',
      },
      { kind: "text", text: "Result: The assignment is accurate, original and safe, and the student still learns the topic." },
    ],
    keywords: ["helper, not a replacement", "Verify facts", "Watch for hallucinations", "Protect privacy", "Follow college rules"],
  },
  {
    id: "genai-a5",
    topicId: "genai",
    conceptId: "genai-what",
    code: "A5",
    classification: "A",
    important: true,
    subtopic: "Gen AI overview note",
    marks: 15,
    statement:
      "Write a detailed note covering:\n(a) the definition of Generative AI,\n(b) at least five real-world application domains with example tools,\n(c) the difference between pre-trained and fine-tuned models, and\n(d) the difference between open-source and closed-source models, with examples of each.",
    answer: [
      {
        kind: "text",
        text: "Concept: Generative AI is changing how text, images, audio, video, music and code are produced. To use it well, a student must know what it is, where it is used, and what kinds of models exist, because the choice of model affects cost, privacy, quality and control.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "text",
        text: "(a) Definition: Generative AI is a category of artificial intelligence that learns patterns from large datasets and uses them to create new content (text, images, audio, video and more), instead of only classifying or analysing existing content.",
      },
      { kind: "text", text: "(b) Application domains with example tools:" },
      {
        kind: "bullets",
        items: [
          "Text: ChatGPT, Claude, Gemini for essays, emails and summaries.",
          "Image: DALL-E, Midjourney for posters and illustrations.",
          "Video: Sora, Runway for short video clips.",
          "Audio / speech: ElevenLabs, Murf for voiceovers.",
          "Music: Suno, MusicGen for background tracks.",
          "Code: GitHub Copilot, Cursor for coding help.",
        ],
      },
      { kind: "text", text: "These are used in education, healthcare, agriculture, marketing and manufacturing." },
      { kind: "text", text: "(c) Pre-trained vs fine-tuned:" },
      {
        kind: "bullets",
        items: [
          "A pre-trained model is trained on broad, general data and is ready to use for many everyday tasks.",
          "A fine-tuned model takes a pre-trained model and trains it further on domain-specific data, so it becomes an expert in a narrow task or industry.",
        ],
      },
      { kind: "text", text: "(d) Open-source vs closed-source:" },
      {
        kind: "table",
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
      },
      { kind: "text", text: 'Example: A college wants an "Exam Helper" chatbot.' },
      {
        kind: "bullets",
        items: [
          "It could start with a pre-trained model such as Gemini to answer general questions immediately.",
          "If it wants answers that match its own syllabus, it could fine-tune an open-source model such as Llama on its notes and past papers.",
          "Because Llama is open-source, the college can run it on its own servers so student data stays private. A closed-source model like GPT-4 would be faster to start with but gives less control.",
        ],
      },
      {
        kind: "text",
        text: "Result: Generative AI creates new content across many domains, and choosing between pre-trained/fine-tuned and open/closed models depends on the task, privacy needs and technical skills available.",
      },
    ],
    keywords: ["Definition", "pre-trained", "fine-tuned", "open-source", "closed-source"],
  },
];
