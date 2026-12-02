import type { Comparison, Topic } from "../types";
import { enemailQuestions } from "./enemail";
import { checkTopics } from "./ennounsTopic";

const PATTERN = { heading: "Pattern", panel: "Email layout" };

const FIVE_TYPES: Comparison = {
  title: "The five email types",
  headers: ["Email", "Purpose", "Key details to include", "Closing request"],
  rows: [
    ["Request to HR (A1)", "Ask for information about a benefit or policy", "Who you are; the exact details you need (coverage, hospitals, dependents, deadline); your reason", "Share the policy document or guide me; I look forward to your response"],
    ["Urgent to IT Helpdesk (A2)", "Get urgent support for a technical problem", "What happened, since when, the error message; steps already tried; impact (client demo, team blocked)", "Kindly treat this as urgent and restore access at the earliest"],
    ["Leave request (A3)", "Ask for leave on exact dates", "Who you are; the exact dates; the reason; how pending work will be handled; reachable in an emergency", "I kindly request you to approve my leave"],
    ["Enquiry to placement cell (A4)", "Ask for specific information about a drive", "Name, branch and year; where you heard about it; eligibility, dates, documents, selection process; your reason", "Share the details or the official notice; I look forward to your reply"],
    ["Complaint to facilities (A5)", "Report a problem and ask for action", "What, where, since when; the impact on classes or events", "Kindly arrange the repairs before a specific date"],
  ],
  memory: "Who you are, what you need, why, and what you want them to do.",
};

export const enemailTopics: Topic[] = [
  {
    id: "enemail",
    title: "Email Writing",
    summary: "The parts of a formal email, good subject lines, and five kinds of email: request, urgent support, leave, enquiry and complaint, each about 150 words.",
    counts: { total: 7, foundational: 2, applied: 5, important: 3 },
    concepts: [
      {
        id: "en-em-parts",
        title: "Parts of a formal email",
        summary: "Date, To, From, Subject, greeting, body, closing and sign-off, each on its own line.",
        demo: "en-em-parts",
        definition: {
          term: "Formal email",
          text: "A formal email is a polite, clearly organised message written to an office, teacher or company.",
        },
        memory: [
          "Date, To, From — when it is sent, the receiver and the sender (name and role).",
          "Subject line — the purpose in a few words, e.g. Request for Leave on 20 October.",
          "Greeting and body — Dear Sir/Madam, then introduction, details, reason and request.",
          "Closing and sign-off — a thank-you line, Yours sincerely, name and designation.",
        ],
        syntax: "Date: …\nTo: …\nFrom: name, role\nSubject: purpose in a few words\n\nDear Sir/Madam,\n\nIntroduction, details, reason, request. Thank-you line.\n\nYours sincerely,\nName\nDesignation",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Parts and their jobs",
            headers: ["Part", "What it does", "Example"],
            rows: [
              ["Date, To, From", "When it is sent, the receiver and the sender (name and role)", "From: Ananya Rao, Project Associate"],
              ["Subject line", "The purpose in a few words", "Request for Leave on 20 October"],
              ["Greeting and body", "Dear Sir/Madam, then introduction, details, reason and request", "Dear Sir/Madam,"],
              ["Closing and sign-off", "A thank-you line, Yours sincerely, name and designation", "Yours sincerely, Ananya Rao, Project Associate"],
            ],
            memory: "Header, subject, greeting, body, sign-off.",
          },
        ],
        questionIds: ["enemail-f1"],
        searchTerms: ["formal email", "parts of an email", "date to from", "greeting", "sign-off", "yours sincerely"],
      },
      {
        id: "en-em-subject",
        title: "Writing a subject line",
        summary: "The short title of the email: short and specific (about 4–8 words) and stating the purpose.",
        demo: "en-em-subject",
        definition: {
          term: "Subject line",
          text: "A subject line is the short title of an email. It tells the reader the purpose of the email before they open it.",
          syntax: "Request for Information about the Hostel Fee Refund Policy",
        },
        memory: [
          "Short and specific (about 4–8 words).",
          "Not vague like “Hello” or “Request”.",
          "States the main purpose clearly.",
          "Add Urgent only when the matter is truly urgent.",
        ],
        syntax: "Purpose + what it is about (4–8 words)\nRequest for Leave on 20 and 21 October 2026\nUrgent: Project Server Down Before Client Demo",
        syntaxLabel: { heading: "Pattern", panel: "Subject line" },
        comparisons: [
          {
            title: "Vague vs good subject lines",
            headers: ["Subject line", "Short and specific?", "States the purpose?"],
            rows: [
              ["Hello", "No: vague", "No"],
              ["Request", "No: vague", "No"],
              ["Request for Information about the Hostel Fee Refund Policy", "Yes", "Yes"],
              ["Urgent: Project Server Down Before Client Demo", "Yes", "Yes, and truly urgent"],
            ],
            memory: "Could the reader guess the email from the subject alone?",
          },
        ],
        questionIds: ["enemail-f2"],
        searchTerms: ["subject line", "4-8 words", "vague", "urgent", "short title"],
      },
      {
        id: "en-em-request",
        title: "Request and enquiry emails",
        summary: "Ask for information politely: introduce yourself, list the exact details you need, give a reason, and close asking for a reply.",
        demo: "en-em-request",
        definition: {
          term: "Request / enquiry email",
          text: "A formal request email asks for information politely and clearly. It needs Date, To, From and a clear Subject, a formal greeting, a short introduction, specific questions, a reason and a polite closing. An enquiry email asks for specific information in a polite, organised way. The reader should know exactly what you need after one reading.",
        },
        memory: [
          "Choose one benefit or policy (for example, medical insurance).",
          "Introduce yourself and your purpose.",
          "List the exact details you need.",
          "Give your reason in one sentence.",
          "Close politely and ask for a response. Length: about 150 words.",
          "A1 marks: subject and format (1), introduction and purpose (1), relevant details and reason (2), polite closing, grammar and mechanics (1).",
        ],
        syntax: "I am … (who you are). I am writing to request …\nI would like to know …\nThis information is important because …\nThank you … I look forward to your response.",
        syntaxLabel: { heading: "Pattern", panel: "Body" },
        comparisons: [FIVE_TYPES],
        questionIds: ["enemail-a1", "enemail-a4"],
        searchTerms: ["request email", "enquiry email", "hr", "medical insurance", "placement cell", "internship drive"],
      },
      {
        id: "en-em-urgent",
        title: "Urgent support email",
        summary: "Explain the problem exactly, the steps already tried and the impact, then request immediate resolution, politely.",
        demo: "en-em-urgent",
        definition: {
          term: "Urgent support email",
          text: "An urgent support email must explain the problem clearly so the IT team can act quickly, while staying polite and formal.",
        },
        memory: [
          "Subject includes the word Urgent and the problem.",
          "Describe the problem exactly: what happened, since when, and the error message.",
          "List the steps you already tried, so the helpdesk does not repeat them.",
          "Explain the impact (the client demo, team members blocked).",
          "Request immediate resolution, offer more details, thank them.",
          "Marks: date, recipient, sender and subject (1), clear description (1), steps already taken and impact (2), request, formal tone, closing and mechanics (1).",
        ],
        syntax: "Subject: Urgent: Project Server Down Before Client Demo\nSince 9:30 a.m. today … (what, since when, error)\nI have already … (steps tried)\nThis issue is seriously affecting … (impact)\nKindly treat this as urgent …",
        syntaxLabel: { heading: "Pattern", panel: "Urgent email" },
        comparisons: [
          {
            title: "Informal vs formal (from the A2 model)",
            headers: ["Informal", "Formal"],
            rows: [
              ["Hey IT,", "Dear IT Support Team,"],
              ["The server is dead.", "Our team’s shared project server has been unreachable."],
              ["Fix this fast!", "Kindly treat this as urgent and restore access at the earliest."],
              ["Thanks", "Thank you for your quick support."],
            ],
            memory: "Urgent, but still polite and formal.",
          },
        ],
        questionIds: ["enemail-a2"],
        searchTerms: ["urgent email", "it helpdesk", "server down", "client demo", "formal tone"],
      },
      {
        id: "en-em-leave",
        title: "Leave request email",
        summary: "Give the exact dates and the reason, and show responsibility by explaining how your work will be handled.",
        demo: "en-em-leave",
        definition: {
          term: "Leave request email",
          text: "A leave request email must give the dates and reason clearly and show responsibility by explaining how work will be managed.",
        },
        memory: [
          "Subject with the leave dates: Request for Leave on 20 and 21 October 2026.",
          "Greet the manager by name: Dear Mr. Iyer,",
          "State the exact dates and the reason for leave.",
          "Explain how pending work will be completed or handed over.",
          "Mention that you can be reached in an emergency.",
          "Request approval. Length: about 150 words.",
        ],
        syntax: "I am writing to request leave for two days, on 20 and 21 October 2026, as …\nI will complete … My colleague, … has agreed to handle …\nI kindly request you to approve my leave.",
        syntaxLabel: { heading: "Pattern", panel: "Body" },
        comparisons: [
          {
            title: "What the A3 model includes",
            headers: ["Point", "In the model"],
            rows: [
              ["Exact dates", "20 and 21 October 2026"],
              ["Reason", "My sister’s wedding in Warangal"],
              ["Work plan", "Two pending module reviews done by 18 October; Divya handles urgent queries; tracker updated"],
              ["Reachable", "Available by phone in case of an emergency"],
              ["Request", "I kindly request you to approve my leave."],
            ],
            memory: "Dates, reason, work plan, request.",
          },
        ],
        questionIds: ["enemail-a3"],
        searchTerms: ["leave request", "leave email", "sister's wedding", "pending work", "approve my leave"],
      },
      {
        id: "en-em-complaint",
        title: "Complaint email",
        summary: "Report the problem firmly but politely, with what, where and since when, the impact, and a request with a date.",
        demo: "en-em-complaint",
        definition: {
          term: "Complaint email",
          text: "A complaint email reports a problem firmly but politely and asks for a clear action. It should give exact details (what, where, since when) and the effect of the problem.",
        },
        memory: [
          "Subject names the problem and place.",
          "Introduce yourself (role and class).",
          "Describe each fault clearly and say since when it has existed.",
          "Explain the impact on classes and any upcoming event.",
          "Request repair by a specific date. Sign off with Yours sincerely.",
          "Marks: format and subject (1), clear description (1), impact and request with a date (2), tone, grammar and mechanics (1).",
        ],
        syntax: "Subject: Repair of Air Conditioner and Projector in Seminar Hall 2\nI am writing to report that … since Monday.\nBecause of these problems, …\nKindly arrange the repairs before 13 October …",
        syntaxLabel: { heading: "Pattern", panel: "Complaint email" },
        comparisons: [FIVE_TYPES],
        questionIds: ["enemail-a5"],
        searchTerms: ["complaint email", "facilities manager", "seminar hall", "air conditioner", "projector", "repair"],
      },
    ],
    revision: [
      { label: "Parts", text: "Date, To, From; Subject; greeting and body; closing and sign-off (Yours sincerely, name, designation).", conceptId: "en-em-parts" },
      { label: "Subject line", text: "The short title: short and specific (about 4–8 words), stating the purpose. Not “Hello” or “Request”.", conceptId: "en-em-subject" },
      { label: "Request email", text: "Introduce yourself, list the exact details, give a reason, close politely asking for a response.", conceptId: "en-em-request" },
      { label: "Urgent email", text: "Problem (what, since when, error), steps already tried, impact, request for immediate resolution.", conceptId: "en-em-urgent" },
      { label: "Leave email", text: "Exact dates, reason, how pending work will be handled, request approval.", conceptId: "en-em-leave" },
      { label: "Complaint email", text: "What, where, since when; impact; repair by a specific date; firm but polite.", conceptId: "en-em-complaint" },
      { label: "Length", text: "Each email should be about 150 words.", conceptId: "en-em-leave" },
    ],
    quickCheck: [
      {
        id: "enemail-q1",
        prompt: "Which is the best subject line?",
        options: ["Hello", "Request", "Request for Information about the Hostel Fee Refund Policy"],
        answer: 2,
        explanation: "It is short and specific and states the purpose; “Hello” and “Request” are vague.",
      },
      {
        id: "enemail-q2",
        prompt: "About how many words should a good subject line have?",
        options: ["1–2", "4–8", "15–20"],
        answer: 1,
        explanation: "Short and specific (about 4–8 words).",
      },
      {
        id: "enemail-q3",
        prompt: "Which sign-off is used in the model emails?",
        options: ["Cheers,", "Yours sincerely,", "Bye,"],
        answer: 1,
        explanation: "Closing and sign-off — a thank-you line, Yours sincerely, name and designation.",
      },
      {
        id: "enemail-q4",
        prompt: "An urgent IT email should list the steps you already tried because…",
        options: ["the helpdesk then does not repeat them", "it makes the email longer"],
        answer: 0,
        explanation: "List the steps you already tried, so the helpdesk does not repeat them.",
      },
      {
        id: "enemail-q5",
        prompt: "A leave email shows responsibility by…",
        options: ["explaining how pending work will be handled", "using the word Urgent"],
        answer: 0,
        explanation: "It must explain how work will be managed.",
      },
      {
        id: "enemail-q6",
        prompt: "A complaint email should ask for…",
        options: ["repair by a specific date", "nothing"],
        answer: 0,
        explanation: "Request repair by a specific date.",
      },
    ],
  },
];

checkTopics(enemailTopics, enemailQuestions);
