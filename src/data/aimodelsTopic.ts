import type { Question, Topic } from "../types";
import { aimodelsQuestions } from "./aimodels";

const EXAMPLE = { heading: "Example", panel: "Example" };
const PROMPT = { heading: "Example prompt", panel: "Prompt" };

export const aimodelsTopics: Topic[] = [
  {
    id: "aimodels",
    title: "Types of AI Models",
    summary: "Open-source or closed-source, pre-trained or fine-tuned, reasoning or standard: what each type is and how to pick one for a need.",
    counts: { total: 9, foundational: 5, applied: 4, important: 3 },
    concepts: [
      {
        id: "am-open",
        title: "Open-source models",
        summary: "The model files are publicly released, so anyone can download, run and customise them.",
        demo: "am-open",
        definition: {
          term: "Open-source model",
          text: "An open-source model is one whose model files are publicly released, so anyone can download, run and customise it.",
          syntax: "download → run on your own server → customise",
        },
        memory: [
          "Examples: Llama and Mistral.",
          "Free to use: usually downloaded without paying for a licence.",
          "Run locally: on your own computer or server, which gives better privacy.",
          "Customisable: modify or fine-tune it, supported by an online community.",
          "Reason to choose it: private data does not have to be sent to an outside company.",
        ],
        syntax: "Model:     Llama (open-source)\nRuns on:   the hospital's own server\nRecords:   stay inside the hospital",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Three features of open-source models",
            headers: ["Feature", "What it means"],
            rows: [
              ["Free to use", "Can usually be downloaded without paying for a licence"],
              ["Run locally", "Runs on your own computer or server, which gives better privacy"],
              ["Customisable", "Developers can modify or fine-tune it, supported by an online community"],
            ],
            memory: "Free, local, customisable. Llama and Mistral.",
          },
        ],
        questionIds: ["am-f1", "am-f4"],
        alsoShowQuestionIds: ["am-a1"],
        searchTerms: ["open-source", "Llama", "Mistral", "run locally", "download"],
      },
      {
        id: "am-closed",
        title: "Closed-source models",
        summary: "Owned by a company and used through its app or service. Easy to start, but your prompts go to the company.",
        demo: "am-closed",
        definition: {
          term: "Closed-source model",
          text: "Closed-source models are AI models owned by a company; their internal files are not shared, and people use them through the company's app or service.",
        },
        memory: [
          "Examples: GPT-4, Claude and Gemini.",
          "Easy to use: start immediately through a website or app, with no setup.",
          "Run on the provider's servers: your prompts are sent to the company.",
          "So be careful with private data.",
          "Official support, but limited customisation. Advanced use usually needs a paid plan.",
        ],
        syntax: "You type:  a prompt in the company's app\nIt goes:   to the provider's servers (GPT-4)\nIt comes:  back as the answer",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Three features of closed-source models",
            headers: ["Feature", "What it means"],
            rows: [
              ["Easy to use", "Start immediately through a website or app, with no setup"],
              ["Run on the provider's servers", "Your prompts are sent to the company, so be careful with private data"],
              ["Official support, limited customisation", "The company maintains and updates the model; users cannot change its inner workings"],
            ],
            memory: "Easy to start, but the data leaves your building.",
          },
        ],
        questionIds: ["am-f5"],
        alsoShowQuestionIds: ["am-a1"],
        searchTerms: ["closed-source", "GPT-4", "Claude", "Gemini", "provider's servers"],
      },
      {
        id: "am-choose",
        title: "Choosing open vs closed source",
        summary: "When data privacy is the top need, where the model runs matters most.",
        demo: "am-choose",
        definition: {
          term: "Choosing a model",
          text: "Open-source models can be downloaded and run on your own servers. Closed-source models run on the provider's servers. When data privacy is the top need, where the model runs matters most.",
        },
        memory: [
          "Compare four points: privacy, customisation, cost, ease and support.",
          '"Records must stay on our servers" means privacy outweighs ease of use.',
          "So the college chatbot should use an open-source model such as Llama.",
          "Trade-off: open-source needs more technical effort.",
        ],
        syntax: 'Rule:     records must stay on our servers\nChoice:   Llama on the college server\nStudent:  "What is my attendance in Physics?"\nResult:   answered from internal data, nothing sent outside',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Open-source versus closed-source for the college chatbot",
            headers: ["Point", "Open-source", "Closed-source"],
            rows: [
              ["Privacy", "Can run fully inside the college, so records never leave", "Sends prompts to an outside company"],
              ["Customisation", "Can be fine-tuned on college data", "Allows only limited changes"],
              ["Cost", "Usually free to use, though it needs hardware", "Usually has paid plans"],
              ["Ease and support", "Needs a technical team and relies on community help", "Easier to start and has official support"],
            ],
            memory: "Privacy first? Open-source. No team and need it fast? Closed-source.",
          },
        ],
        questionIds: ["am-a1"],
        searchTerms: ["choose", "college chatbot", "academic records", "privacy", "privacy outweighs ease of use"],
      },
      {
        id: "am-finetuned",
        title: "Fine-tuned models",
        summary: "A pre-trained model trained further on one domain, so it becomes an expert in that narrow area.",
        demo: "am-finetuned",
        definition: {
          term: "Fine-tuned model",
          text: "A fine-tuned model is a pre-trained model that has been trained further on domain-specific data so that it becomes an expert in a narrow task or industry.",
          syntax: "pre-trained model + domain-specific data → fine-tuned model",
        },
        memory: [
          "It starts from a pre-trained model.",
          "It keeps its general language skills.",
          "It learns the special words, style and facts of that domain.",
          "Example: trained further on a company's customer-support chats, it answers in the company's style.",
        ],
        syntax: "Start:  a general language model\nAdd:    the company's customer-support chats\nGet:    answers in the company's style",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "General model versus fine-tuned model",
            headers: ["", "General model", "Fine-tuned model"],
            rows: [
              ["General language skills", "Yes", "Keeps them"],
              ["Special words, style and facts of a domain", "Not learned", "Learned from domain-specific data"],
              ["Customer-support example", "A general answer", "An answer in the company's style"],
            ],
            memory: "Fine-tuning keeps the general skills and adds the domain.",
          },
        ],
        questionIds: ["am-f3"],
        alsoShowQuestionIds: ["am-a2"],
        searchTerms: ["fine-tuned", "fine-tuning", "domain-specific", "customer-support chats"],
      },
      {
        id: "am-pretrained-vs",
        title: "Pre-trained vs fine-tuned",
        summary: "General model or specialised expert? Specialised fields like medicine often need fine-tuning.",
        demo: "am-pretrained-vs",
        definition: {
          term: "Pre-trained and fine-tuned",
          text: "A pre-trained model learns from broad, general data and can do many everyday tasks. A fine-tuned model is a pre-trained model trained further on domain-specific data, so it becomes an expert in one field.",
        },
        memory: [
          "Pre-trained: works out of the box, but may miss or misuse rare medical terms.",
          "Fine-tuned: trained on thousands of example medical reports and summaries.",
          "Fine-tuning needs good-quality domain data and technical work.",
          "The fine-tuned model gives more accurate and consistent medical summaries.",
          "Doctors must still review the summaries, whichever model is used.",
        ],
        syntax:
          'Report:       "Patient presents with dyspnoea and bilateral pedal oedema."\nPre-trained:  "Patient has some breathing and swelling issues."\nFine-tuned:   "Shortness of breath (dyspnoea) with swelling in both feet\n               (bilateral pedal oedema),"',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Pre-trained versus fine-tuned for the hospital",
            headers: ["Point", "Pre-trained model", "Fine-tuned model"],
            rows: [
              ["What it knows", "General English and common facts", "The hospital's terms and summary style"],
              ["Effort", "No extra training; works out of the box", "Needs good-quality domain data and technical work"],
              ["Accuracy for the task", "May miss or misuse rare medical terms", "More accurate and consistent medical summaries"],
              ["Safety", "Doctors must still review the summaries", "Doctors must still review the summaries"],
            ],
            memory: "Medicine needs the expert: fine-tune, then a doctor still checks.",
          },
        ],
        questionIds: ["am-a2"],
        searchTerms: ["pre-trained", "hospital", "medical terms", "dyspnoea", "bilateral pedal oedema"],
      },
      {
        id: "am-reasoning",
        title: "Reasoning models",
        summary: "They think step by step before answering, so they suit complex, multi-step problems.",
        demo: "am-reasoning",
        definition: {
          term: "Reasoning model",
          text: 'Reasoning models are best suited for complex, multi-step problems. They "think step by step" before answering: they break the problem into smaller parts, work through each part and check their logic.',
        },
        memory: [
          "Break the problem into smaller parts.",
          "Work through each part.",
          "Check the logic.",
          "Slower than normal chat models, but more accurate for maths, logic and planning.",
          "Example: a multi-step aptitude puzzle about train timings.",
        ],
        syntax: "1. Break the problem into smaller parts\n2. Work through each part\n3. Check the logic\n4. Then answer",
        syntaxLabel: { heading: "How it thinks", panel: "Reasoning steps" },
        questionIds: ["am-f2"],
        alsoShowQuestionIds: ["am-a3"],
        searchTerms: ["reasoning model", "step by step", "multi-step", "train timings"],
      },
      {
        id: "am-reasoning-vs",
        title: "Reasoning vs standard models",
        summary: "Standard models are fast for simple tasks. Reasoning models are slower but better for hard, multi-step problems.",
        demo: "am-reasoning-vs",
        definition: {
          term: "Reasoning versus standard",
          text: 'Standard chat models answer quickly by predicting a good reply in one go. Reasoning models take extra time to "think step by step" before answering, breaking a problem into parts and checking their work.',
        },
        memory: [
          "Speed: standard replies almost instantly; reasoning is slower.",
          "Hard problems: reasoning makes fewer mistakes in maths, logic, planning and analysis.",
          "Birthday message for Ravi: standard model.",
          "Five-friends seating puzzle: reasoning model.",
          "A reasoning model on a simple task wastes time without improving the answer much.",
        ],
        syntax: '(i)  "Write a 2-line funny birthday wish for my friend Ravi"\n     → standard model\n(ii) "Five friends sit in a row; ... who sits in the middle?"\n     → reasoning model',
        syntaxLabel: PROMPT,
        comparisons: [
          {
            title: "Standard versus reasoning models",
            headers: ["Point", "Standard model", "Reasoning model"],
            rows: [
              ["Speed", "Replies almost instantly", "Slower; works through steps first"],
              ["Accuracy on hard problems", "Makes more mistakes", "Fewer mistakes in maths, logic, planning and analysis"],
              ["Best use", "Simple writing, chatting and quick facts", "Puzzles, proofs, planning and detailed comparisons"],
              ["Cost of effort", "Right for simple tasks", "Wastes time on a simple task without improving the answer much"],
            ],
            memory: "Quick and simple: standard. Complex and multi-step: reasoning.",
          },
        ],
        questionIds: ["am-a3"],
        searchTerms: ["standard model", "fast-response", "birthday message", "logic puzzle", "speed"],
      },
      {
        id: "am-match",
        title: "Matching model types to needs",
        summary: "Find the main need, match it to a model type, and name one trade-off. There is no single best model.",
        demo: "am-match",
        definition: {
          term: "Three ways to group models",
          text: "Open-source vs closed-source (who controls it and where it runs), pre-trained vs fine-tuned (general vs specialised), and reasoning vs standard (step-by-step thinking vs fast replies). The best choice depends on privacy, the type of task and the skills available.",
        },
        memory: [
          "Step 1: list the main need (privacy, accuracy on hard logic, or ease of setup).",
          "Step 2: match the need to the model type that serves it best.",
          "Step 3: mention one trade-off.",
          "Law firm: open-source, fine-tuned. Probability: reasoning. Startup: closed-source, pre-trained.",
        ],
        syntax: "Need: privacy           → open-source (fine-tuned for legal terms)\nNeed: multi-step logic  → reasoning model\nNeed: no technical team → closed-source, pre-trained",
        syntaxLabel: { heading: "Example", panel: "Need → model type" },
        comparisons: [
          {
            title: "Three ways to group AI models",
            headers: ["Grouping", "What it tells you"],
            rows: [
              ["Open-source vs closed-source", "Who controls it and where it runs"],
              ["Pre-trained vs fine-tuned", "General vs specialised"],
              ["Reasoning vs standard", "Step-by-step thinking vs fast replies"],
            ],
            memory: "Where it runs, how specialised, how it thinks.",
          },
          {
            title: "The three scenarios",
            headers: ["Scenario", "Best choice", "Main reason"],
            rows: [
              ["(a) Law firm", "Open-source, fine-tuned", "Privacy and legal accuracy"],
              ["(b) Probability", "Reasoning model", "Multi-step accuracy"],
              ["(c) Startup", "Closed-source, pre-trained", "Easy, no setup"],
            ],
            memory: "There is no single best model; it depends on the need.",
          },
        ],
        questionIds: ["am-a4"],
        searchTerms: ["matching", "law firm", "probability", "startup", "trade-off", "Custom GPT"],
      },
    ],
    revision: [
      { label: "Open-source", text: "Files publicly released. Llama, Mistral. Free, run locally, customisable.", conceptId: "am-open" },
      { label: "Closed-source", text: "Owned by a company, used through its app. GPT-4, Claude, Gemini. Easy to start; prompts go to the company.", conceptId: "am-closed" },
      { label: "Choosing", text: '"Records must stay on our servers": privacy outweighs ease, so open-source.', conceptId: "am-choose" },
      { label: "Fine-tuned", text: "Pre-trained model + domain-specific data = an expert in a narrow task.", conceptId: "am-finetuned" },
      { label: "Hospital", text: "Fine-tuned summarises medical terms more accurately. Doctors still review.", conceptId: "am-pretrained-vs" },
      { label: "Reasoning", text: "Thinks step by step: break into parts, work through each, check the logic.", conceptId: "am-reasoning" },
      { label: "Speed vs accuracy", text: "Standard is fast for simple tasks. Reasoning is slower but better for multi-step problems.", conceptId: "am-reasoning-vs" },
      { label: "Matching", text: "Law firm open + fine-tuned · probability reasoning · startup closed + pre-trained.", conceptId: "am-match" },
    ],
    quickCheck: [
      {
        id: "am-q1",
        prompt: "Which of these is an open-source model?",
        options: ["GPT-4", "Llama", "Claude", "Gemini"],
        answer: 1,
        explanation: "Llama and Mistral are open-source. GPT-4, Claude and Gemini are closed-source.",
      },
      {
        id: "am-q2",
        prompt: "Why might a hospital choose Llama?",
        options: ["It has official company support", "It can run locally, so patient records stay private", "It needs no setup at all", "It only runs on the provider's servers"],
        answer: 1,
        explanation: "It can run on the hospital's own server, so private data does not go to an outside company.",
      },
      {
        id: "am-q3",
        prompt: "Which model category is best for complex, multi-step problems?",
        options: ["Standard chat models", "Reasoning models", "Closed-source models", "Pre-trained models"],
        answer: 1,
        explanation: "Reasoning models think step by step and check their logic.",
      },
      {
        id: "am-q4",
        prompt: "With a closed-source model, where do your prompts go?",
        options: ["They stay on your computer", "To the company's servers", "To your college server", "Nowhere"],
        answer: 1,
        explanation: "Closed-source models run on the provider's servers, so be careful with private data.",
      },
      {
        id: "am-q5",
        prompt: "A fine-tuned model is…",
        options: [
          "A model trained from nothing",
          "A pre-trained model trained further on domain-specific data",
          "Any closed-source model",
          "A model that has lost its language skills",
        ],
        answer: 1,
        explanation: "It keeps its general skills and learns the words, style and facts of one domain.",
      },
      {
        id: "am-q6",
        prompt: "Which model should a student use for a 2-line birthday wish?",
        options: ["A reasoning model", "A standard model", "A fine-tuned medical model", "None"],
        answer: 1,
        explanation: "It is a simple task. A fast standard reply is perfect.",
      },
      {
        id: "am-q7",
        prompt: "A startup with no technical team wants a support bot. Best choice?",
        options: ["Open-source, fine-tuned", "Closed-source, pre-trained", "A reasoning model", "Build a model from nothing"],
        answer: 1,
        explanation: "It is easy to use without a technical team. Trade-off: less control, and data goes to the provider.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(aimodelsQuestions.map((question) => [question.id, question]));

for (const topic of aimodelsTopics) {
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
  for (const question of aimodelsQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
