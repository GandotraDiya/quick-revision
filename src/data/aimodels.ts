import type { Question } from "../types";

export const aimodelsQuestions: Question[] = [
  {
    id: "am-f1",
    topicId: "aimodels",
    conceptId: "am-open",
    code: "F1",
    classification: "F",
    important: true,
    subtopic: "Open-source model example",
    marks: 2,
    statement: "Give one example of an open-source generative AI model, and state one reason a user might choose it.",
    answer: [
      {
        kind: "bullets",
        items: [
          "Example: Llama (another example is Mistral).",
          "An open-source model is one whose model files are publicly released, so anyone can download, run and customise it.",
          "Reason to choose it: it can be run on your own computer or server, so private data does not have to be sent to an outside company.",
        ],
      },
      { kind: "note", text: "For instance, a hospital can run Llama locally to keep patient records private." },
    ],
    keywords: ["Llama", "Mistral", "publicly released", "own computer or server"],
  },
  {
    id: "am-f2",
    topicId: "aimodels",
    conceptId: "am-reasoning",
    code: "F2",
    classification: "F",
    important: true,
    subtopic: "Reasoning models",
    marks: 2,
    statement: "Which model category is best suited for complex, multi-step problems?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Reasoning models are best suited for complex, multi-step problems.",
          'They "think step by step" before answering: they break the problem into smaller parts, work through each part and check their logic.',
          "They are slower than normal chat models but more accurate for maths, logic and planning tasks.",
        ],
      },
      { kind: "note", text: "Example: Solving a multi-step aptitude puzzle about train timings is better done with a reasoning model." },
    ],
    keywords: ["Reasoning models", "step by step", "check their logic", "slower"],
  },
  {
    id: "am-f3",
    topicId: "aimodels",
    conceptId: "am-finetuned",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Fine-tuned model",
    marks: 2,
    statement: "What is a fine-tuned model? Give one example.",
    answer: [
      {
        kind: "bullets",
        items: [
          "A fine-tuned model is a pre-trained model that has been trained further on domain-specific data so that it becomes an expert in a narrow task or industry.",
          "It keeps its general language skills but learns the special words, style and facts of that domain.",
        ],
      },
      {
        kind: "note",
        text: "Example: A general language model trained further on a company's customer-support chats, so it answers customer questions in the company's style.",
      },
    ],
    keywords: ["pre-trained model", "domain-specific data", "special words, style and facts"],
  },
  {
    id: "am-f4",
    topicId: "aimodels",
    conceptId: "am-open",
    code: "F4",
    classification: "F",
    important: false,
    subtopic: "Features of open-source models",
    marks: 3,
    statement: "List any three features of open-source generative AI models, with one example model.",
    answer: [
      { kind: "text", text: "Open-source models are AI models whose files are publicly released for anyone to use and modify." },
      {
        kind: "bullets",
        items: [
          "Free to use: they can usually be downloaded without paying for a licence.",
          "Run locally: they can run on your own computer or server, which gives better privacy.",
          "Customisable: developers can modify or fine-tune them for their own needs, supported by an online community.",
        ],
      },
      { kind: "note", text: "Example: Llama and Mistral are well-known open-source models." },
    ],
    keywords: ["Free to use", "Run locally", "Customisable"],
  },
  {
    id: "am-f5",
    topicId: "aimodels",
    conceptId: "am-closed",
    code: "F5",
    classification: "F",
    important: false,
    subtopic: "Features of closed-source models",
    marks: 3,
    statement: "List any three features of closed-source generative AI models, with one example model.",
    answer: [
      {
        kind: "text",
        text: "Closed-source models are AI models owned by a company; their internal files are not shared, and people use them through the company's app or service.",
      },
      {
        kind: "bullets",
        items: [
          "Easy to use: you can start immediately through a website or app, with no setup.",
          "Run on the provider's servers: your prompts are sent to the company, so you must be careful with private data.",
          "Official support and limited customisation: the company maintains and updates the model, but users cannot change its inner workings. Advanced use usually needs a paid plan.",
        ],
      },
      { kind: "note", text: "Example: GPT-4, Claude and Gemini are closed-source models." },
    ],
    keywords: ["Easy to use", "provider's servers", "Official support and limited customisation"],
  },
  {
    id: "am-a1",
    topicId: "aimodels",
    conceptId: "am-choose",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Choosing open vs closed source",
    marks: 5,
    statement:
      "A college wants to build a chatbot that answers questions using its students' academic records, and the records must not leave the college's own servers. Compare open-source and closed-source models for this need and justify which one the college should choose.",
    answer: [
      {
        kind: "text",
        text: "Concept: Open-source models (like Llama, Mistral) can be downloaded and run on your own servers. Closed-source models (like GPT-4, Claude, Gemini) run on the provider's servers. When data privacy is the top need, where the model runs matters most.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Privacy: Open-source can run fully inside the college, so records never leave. Closed-source sends prompts to an outside company.",
          "Customisation: Open-source can be fine-tuned on college data. Closed-source allows only limited changes.",
          "Cost: Open-source is usually free to use, though it needs hardware. Closed-source usually has paid plans.",
          "Ease and support: Closed-source is easier to start and has official support. Open-source needs a technical team and relies on community help.",
          'Decision: Since the main rule is "records must stay on our servers", privacy outweighs ease of use.',
        ],
      },
      {
        kind: "text",
        text: 'Example: The college downloads Llama, installs it on its own server, and connects it to the student records database. A student asks, "What is my attendance in Physics?" and the chatbot answers from internal data, with nothing sent outside.',
      },
      {
        kind: "text",
        text: "Result: The college should choose an open-source model, because it meets the privacy requirement and can be customised, even though it needs more technical effort than a closed-source model.",
      },
    ],
    keywords: ["Privacy", "Customisation", "Cost", "Ease and support", "open-source"],
  },
  {
    id: "am-a2",
    topicId: "aimodels",
    conceptId: "am-pretrained-vs",
    code: "A2",
    classification: "A",
    important: false,
    subtopic: "Pre-trained vs fine-tuned scenario",
    marks: 5,
    statement:
      "A hospital wants an AI tool that can summarise doctors' reports using correct medical terms. Explain the difference between a pre-trained model and a fine-tuned model, and justify which one suits the hospital better.",
    answer: [
      {
        kind: "text",
        text: "Concept: A pre-trained model learns from broad, general data and can do many everyday tasks. A fine-tuned model is a pre-trained model trained further on domain-specific data, so it becomes an expert in one field. Specialised fields like medicine often need fine-tuning.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Pre-trained model: knows general English and common facts; works out of the box; may miss or misuse rare medical terms.",
          "Fine-tuned model: starts from the pre-trained model and is trained on thousands of example medical reports and summaries; learns the hospital's terms and summary style.",
          "Effort: pre-trained needs no extra training; fine-tuning needs good-quality domain data and technical work.",
          "Accuracy for the task: the fine-tuned model gives more accurate and consistent medical summaries.",
          "Safety: doctors must still review the summaries, whichever model is used.",
        ],
      },
      { kind: "text", text: 'Example: A report says "Patient presents with dyspnoea and bilateral pedal oedema."' },
      {
        kind: "bullets",
        items: [
          'A pre-trained model may write a vague summary such as "Patient has some breathing and swelling issues."',
          'A fine-tuned model writes: "Shortness of breath (dyspnoea) with swelling in both feet (bilateral pedal oedema)," in the hospital\'s standard format.',
        ],
      },
      { kind: "text", text: "Result: The hospital should use a fine-tuned model, because it handles medical language more accurately for this narrow task." },
    ],
    keywords: ["Pre-trained model", "Fine-tuned model", "Effort", "Accuracy for the task", "Safety"],
  },
  {
    id: "am-a3",
    topicId: "aimodels",
    conceptId: "am-reasoning-vs",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Reasoning vs standard models",
    marks: 5,
    statement:
      "Explain how reasoning models differ from standard (fast-response) chat models, and justify which one a student should use for (i) writing a short birthday message and (ii) solving a multi-step logic puzzle.",
    answer: [
      {
        kind: "text",
        text: 'Concept: Standard chat models answer quickly by predicting a good reply in one go. Reasoning models take extra time to "think step by step" before answering, breaking a problem into parts and checking their work. This makes them better for complex, multi-step problems.',
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Speed: standard models reply almost instantly; reasoning models are slower because they work through steps first.",
          "Accuracy on hard problems: reasoning models make fewer mistakes in maths, logic, planning and analysis.",
          "Best use: standard models suit simple writing, chatting and quick facts; reasoning models suit puzzles, proofs, planning and detailed comparisons.",
          "Cost of effort: using a reasoning model for a simple task wastes time without improving the answer much.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "text",
        text: '(i) Birthday message: use a standard model. The prompt "Write a 2-line funny birthday wish for my friend Ravi" is simple, and a fast reply is perfect.',
      },
      {
        kind: "text",
        text: '(ii) Logic puzzle: use a reasoning model. For "Five friends sit in a row; A is not at either end, B sits right of C... who sits in the middle?", the model must test each condition step by step, which reasoning models do more reliably.',
      },
      { kind: "text", text: "Result: Standard model for quick, simple tasks; reasoning model for complex, multi-step problems." },
    ],
    keywords: ["Speed", "Accuracy on hard problems", "Best use", "Cost of effort"],
  },
  {
    id: "am-a4",
    topicId: "aimodels",
    conceptId: "am-match",
    code: "A4",
    classification: "A",
    important: false,
    subtopic: "Matching model types to needs",
    marks: 10,
    statement:
      "Analyse each scenario below and justify which type of model is most suitable (open-source or closed-source, pre-trained or fine-tuned, reasoning or standard):\n(a) A law firm wants to summarise confidential client files.\n(b) A student wants help with a multi-step probability problem.\n(c) A small startup wants a customer-support bot that answers in the style of its own FAQ, with no technical team.",
    answer: [
      {
        kind: "text",
        text: "Concept: AI models can be grouped in three useful ways: open-source vs closed-source (who controls it and where it runs), pre-trained vs fine-tuned (general vs specialised), and reasoning vs standard (step-by-step thinking vs fast replies). The best choice depends on privacy, the type of task and the skills available.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "List the main need of each scenario (privacy, accuracy on hard logic, or ease of setup).",
          "Match each need to the model type that serves it best.",
          "Mention one trade-off for each choice.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "text",
        text: "(a) Law firm: The main need is privacy. An open-source model such as Llama or Mistral can run on the firm's own servers so confidential files never leave the office. It can also be fine-tuned on past legal summaries so it uses correct legal terms. Trade-off: the firm needs IT staff to set it up.",
      },
      {
        kind: "text",
        text: "(b) Probability problem: The main need is correct multi-step thinking. A reasoning model works step by step (list outcomes, count favourable cases, divide) and checks its logic, so it is more reliable than a fast standard model. Trade-off: it takes a little longer to answer.",
      },
      {
        kind: "text",
        text: "(c) Startup support bot: The main need is ease of use without a technical team. A closed-source, pre-trained model such as GPT-4, Claude or Gemini can be used directly, and the startup can guide it with its FAQ text and clear instructions (for example, as a Custom GPT). Trade-off: less control and data goes to the provider, so it should avoid sharing sensitive customer data.",
      },
      {
        kind: "table",
        headers: ["Scenario", "Best choice", "Main reason"],
        rows: [
          ["(a) Law firm", "Open-source, fine-tuned", "Privacy and legal accuracy"],
          ["(b) Probability", "Reasoning model", "Multi-step accuracy"],
          ["(c) Startup", "Closed-source, pre-trained", "Easy, no setup"],
        ],
      },
      { kind: "text", text: 'Result: There is no single "best" model; the right type depends on the need in each situation.' },
    ],
    keywords: ["open-source vs closed-source", "pre-trained vs fine-tuned", "reasoning vs standard", "Trade-off"],
  },
];
