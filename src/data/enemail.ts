import type { AnswerPart, Question } from "../types";

/** The five model emails. Each line (Date, To, From, Subject, greeting, body, each sign-off line) is on its own line. */
export const EMAIL_MODELS = {
  hr: {
    date: "28 September 2026",
    to: "Human Resources Department",
    from: "Ananya Rao, Project Associate",
    subject: "Request for Information about Medical Insurance Benefits",
    greeting: "Dear Sir/Madam,",
    body: "I am Ananya Rao, a Project Associate in the Product Development team, and I joined the company in July 2026. I am writing to request information about the medical insurance benefits available to employees. I would like to know the coverage provided, the list of hospitals included, and whether dependent family members can be added to the policy. Kindly also let me know the last date for adding family members this year. This information is important because I am planning my family’s healthcare arrangements and need to understand the benefits available to me. I would be grateful if you could share the policy document or guide me to the relevant employee portal. Thank you for your assistance. I look forward to your response.",
    signoff: ["Yours sincerely,", "Ananya Rao", "Project Associate"],
    count: "(Word count: 152)",
  },
  it: {
    date: "6 October 2026",
    to: "IT Helpdesk",
    from: "Sneha Kulkarni, Software Trainee",
    subject: "Urgent: Project Server Down Before Client Demo",
    greeting: "Dear IT Support Team,",
    body: "I am Sneha Kulkarni, a Software Trainee in the Mobile Apps team. Since 9:30 a.m. today, our team’s shared project server has been unreachable, and the page shows a “Connection timed out” error. I have already restarted my laptop, checked the office Wi-Fi and asked two colleagues to connect, but none of us can access the server. This issue is seriously affecting our work because our client demo is scheduled for tomorrow at 11 a.m., and all our test builds are stored on this server. At present, five team members are unable to continue testing. Kindly treat this as urgent and restore access at the earliest. Please let me know if you need any further details. Thank you for your quick support.",
    signoff: ["Yours sincerely,", "Sneha Kulkarni", "Software Trainee"],
    count: "(Word count: 152)",
  },
  leave: {
    date: "7 October 2026",
    to: "Mr. Suresh Iyer, Team Manager",
    from: "Kiran Reddy, Associate Content Developer",
    subject: "Request for Leave on 20 and 21 October 2026",
    greeting: "Dear Mr. Iyer,",
    body: "I am Kiran Reddy, Associate Content Developer in your team. I am writing to request leave for two days, on 20 and 21 October 2026, as I need to attend my sister’s wedding in Warangal. The family functions require my presence on both days. I will complete the two pending module reviews by 18 October. My colleague, Divya, has agreed to handle any urgent queries, and I have shared the project files and status with her. I have also updated the shared tracker with my task details. I will also be available by phone in case of an emergency. I kindly request you to approve my leave. Thank you for your understanding and support.",
    signoff: ["Yours sincerely,", "Kiran Reddy", "Associate Content Developer"],
    count: "(Word count: 150)",
  },
  placement: {
    date: "7 October 2026",
    to: "Placement Cell, JOY University",
    from: "Rohan Das, B.Tech CSE, First Year",
    subject: "Request for Details of the Upcoming Internship Drive",
    greeting: "Dear Sir/Madam,",
    body: "I am Rohan Das, a first-year B.Tech Computer Science student. I saw the notice about the internship drive planned for November, and I am writing to request more details about it. I would like to know the eligibility criteria, the registration deadline, the documents required, the stages of the selection process and the expected stipend. I would also like to know whether first-year students are allowed to apply. This information is important because I want to prepare my resume and practise for the tests well in advance. I would be grateful if you could share the details or the official notice. Thank you for your time and guidance. I look forward to your reply.",
    signoff: ["Yours sincerely,", "Rohan Das", "B.Tech CSE, First Year"],
    count: "(Word count: 150)",
  },
  complaint: {
    date: "7 October 2026",
    to: "Facilities Manager",
    from: "Aditi Sharma, Class Representative, B.Tech ECE Section B",
    subject: "Repair of Air Conditioner and Projector in Seminar Hall 2",
    greeting: "Dear Sir,",
    body: "I am Aditi Sharma, the class representative of B.Tech ECE Section B. I am writing to report that the air conditioner and the projector in Seminar Hall 2 have not been working since Monday. The air conditioner makes a loud noise and does not cool the room, and the projector switches off a few minutes after it is turned on. Because of these problems, our classes have been uncomfortable, and two faculty members could not show their slides. Our department has also planned a guest lecture in this hall on 14 October. Kindly arrange the repairs before 13 October so that the lecture can take place smoothly. Thank you for your prompt attention.",
    signoff: ["Yours sincerely,", "Aditi Sharma", "Class Representative"],
    count: "(Word count: 148)",
  },
};

export type EmailModel = (typeof EMAIL_MODELS)[keyof typeof EMAIL_MODELS];

export function emailText(model: EmailModel) {
  return [`Date: ${model.date}`, `To: ${model.to}`, `From: ${model.from}`, `Subject: ${model.subject}`, "", model.greeting, "", model.body, "", ...model.signoff].join("\n");
}

function applied(concept: string, steps: string[], model: EmailModel): AnswerPart[] {
  return [
    { kind: "text", text: concept },
    { kind: "text", text: "Steps:" },
    { kind: "bullets", items: steps },
    { kind: "text", text: "Example: Model email:" },
    { kind: "model", text: emailText(model), count: model.count },
  ];
}

export const enemailQuestions: Question[] = [
  {
    id: "enemail-f1",
    topicId: "enemail",
    conceptId: "en-em-parts",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Parts of a formal email",
    marks: 2,
    statement: "List the main parts of a formal email.",
    answer: [
      { kind: "text", text: "A formal email is a polite, clearly organised message written to an office, teacher or company. Its main parts are:" },
      {
        kind: "bullets",
        items: [
          "Date, To, From — when it is sent, the receiver and the sender (name and role).",
          "Subject line — the purpose in a few words, e.g. Request for Leave on 20 October.",
          "Greeting and body — Dear Sir/Madam, then introduction, details, reason and request.",
          "Closing and sign-off — a thank-you line, Yours sincerely, name and designation.",
        ],
      },
    ],
    keywords: ["Date, To, From", "Subject line", "Greeting and body", "Closing and sign-off"],
  },
  {
    id: "enemail-f2",
    topicId: "enemail",
    conceptId: "en-em-subject",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Writing a subject line",
    marks: 2,
    statement: "What is a subject line in an email? State two qualities of a good subject line and write one example.",
    answer: [
      { kind: "text", text: "A subject line is the short title of an email. It tells the reader the purpose of the email before they open it." },
      {
        kind: "bullets",
        items: [
          "It is short and specific (about 4–8 words), not vague like “Hello” or “Request”.",
          "It states the main purpose clearly, and may add Urgent only when the matter is truly urgent.",
        ],
      },
      { kind: "note", text: "Example: Request for Information about the Hostel Fee Refund Policy" },
    ],
    keywords: ["short title", "short and specific", "4–8 words", "main purpose"],
  },
  {
    id: "enemail-a1",
    topicId: "enemail",
    conceptId: "en-em-request",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Email to HR requesting information",
    marks: 5,
    statement:
      "Write an email in 150 words to the Human Resources Department requesting information about an employee benefit or company policy.\nInclude the following points:\nA clear subject line stating the purpose of the email\nBrief introduction explaining who you are and why you are writing\nSpecific details of the information or policy you want to know about\nReason why this information is important for you\nPolite closing thanking the recipient and requesting a response",
    answer: applied(
      "Concept: A formal request email asks for information politely and clearly. It needs Date, To, From and a clear Subject, a formal greeting, a short introduction, specific questions, a reason and a polite closing. Marks: subject and format (1), introduction and purpose (1), relevant details and reason (2), polite closing, grammar and mechanics (1). Length should be about 150 words.",
      [
        "Choose one benefit or policy (for example, medical insurance).",
        "Write the Date, To, From and a specific Subject line.",
        "Start with Dear Sir/Madam and introduce yourself and your purpose.",
        "List the exact details you need (coverage, hospitals, dependents, deadline).",
        "Give your reason in one sentence.",
        "Close politely, ask for a response and sign off with name and designation. Count the words.",
      ],
      EMAIL_MODELS.hr,
    ),
    keywords: ["request email", "about 150 words", "Marks"],
  },
  {
    id: "enemail-a2",
    topicId: "enemail",
    conceptId: "en-em-urgent",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Urgent email to IT Helpdesk",
    marks: 5,
    statement:
      "Write an email of about 150 words to the IT Helpdesk requesting urgent support because your team’s shared project server has stopped working one day before an important client demo.\nInclude the following:\nDate, To, From, Subject line\nGreeting and introduction (your role in the company)\nDescription of the technical problem\nSteps you have already tried to fix it\nImpact of the issue on your work/project\nRequest for immediate resolution\nPolite closing and formal sign-off",
    answer: applied(
      "Concept: An urgent support email must explain the problem clearly so the IT team can act quickly, while staying polite and formal. Marks: date, recipient, sender and subject (1), clear description of the technical problem (1), steps already taken and impact on work (2), request, formal tone, closing and mechanics (1). Length should be about 150 words.",
      [
        "Write Date, To, From and a Subject that includes the word Urgent and the problem.",
        "Greet the team and state your name, role and team.",
        "Describe the problem exactly: what happened, since when, and the error message.",
        "List the steps you already tried, so the helpdesk does not repeat them.",
        "Explain the impact (the client demo, team members blocked).",
        "Request immediate resolution, offer more details, thank them and sign off. Count the words.",
      ],
      EMAIL_MODELS.it,
    ),
    keywords: ["urgent support email", "about 150 words", "Marks"],
  },
  {
    id: "enemail-a3",
    topicId: "enemail",
    conceptId: "en-em-leave",
    code: "A3",
    classification: "A",
    important: true,
    subtopic: "Leave request email",
    marks: 5,
    statement:
      "Write an email of about 150 words to your team manager requesting two days of leave to attend your sister’s wedding.\nInclude:\nDate, To, From and a clear subject line\nWho you are and the exact leave dates\nThe reason for leave\nHow your pending work will be handled\nA polite closing requesting approval",
    answer: applied(
      "Concept: A leave request email must give the dates and reason clearly and show responsibility by explaining how work will be managed. Marks are usually given for format and subject (1), clear purpose and dates (1), reason and work plan (2), polite request, grammar and mechanics (1). Length should be about 150 words.",
      [
        "Write Date, To, From and a Subject with the leave dates.",
        "Greet the manager by name and introduce yourself.",
        "State the exact dates and the reason for leave.",
        "Explain how pending work will be completed or handed over.",
        "Mention that you can be reached in an emergency.",
        "Request approval, thank the manager and sign off. Count the words.",
      ],
      EMAIL_MODELS.leave,
    ),
    keywords: ["leave request email", "about 150 words", "Marks"],
  },
  {
    id: "enemail-a4",
    topicId: "enemail",
    conceptId: "en-em-request",
    code: "A4",
    classification: "A",
    important: false,
    subtopic: "Enquiry email to placement cell",
    marks: 5,
    statement:
      "Write an email of about 150 words to the Placement Cell of your college asking for details about an upcoming internship drive.\nInclude:\nDate, To, From and a clear subject line\nYour introduction (name, branch and year)\nThe specific details you need (eligibility, dates, documents, selection process)\nWhy the information is important to you\nA polite closing",
    answer: applied(
      "Concept: An enquiry email asks for specific information in a polite, organised way. The reader should know exactly what you need after one reading. Marks: format and subject (1), introduction and purpose (1), specific details and reason (2), polite closing, grammar and mechanics (1). Length should be about 150 words.",
      [
        "Write Date, To, From and a clear Subject.",
        "Greet formally and introduce yourself (name, branch, year).",
        "Mention where you heard about the drive and state your purpose.",
        "List the details you need in one or two clear sentences.",
        "Give your reason for asking.",
        "Thank the reader, request a reply and sign off. Count the words.",
      ],
      EMAIL_MODELS.placement,
    ),
    keywords: ["enquiry email", "about 150 words", "Marks"],
  },
  {
    id: "enemail-a5",
    topicId: "enemail",
    conceptId: "en-em-complaint",
    code: "A5",
    classification: "A",
    important: false,
    subtopic: "Complaint email to facilities",
    marks: 5,
    statement:
      "Write an email of about 150 words to the Facilities Manager reporting that the air conditioner and projector in Seminar Hall 2 are not working.\nInclude:\nDate, To, From and a subject line\nWho you are\nA description of the problem\nThe impact on classes or events\nA request for repair by a specific date\nA polite closing",
    answer: applied(
      "Concept: A complaint email reports a problem firmly but politely and asks for a clear action. It should give exact details (what, where, since when) and the effect of the problem. Marks: format and subject (1), clear description (1), impact and request with a date (2), tone, grammar and mechanics (1). Length should be about 150 words.",
      [
        "Write Date, To, From and a Subject naming the problem and place.",
        "Greet and introduce yourself (role and class).",
        "Describe each fault clearly and say since when it has existed.",
        "Explain the impact on classes and any upcoming event.",
        "Request repair by a specific date.",
        "Thank the reader and sign off with Yours sincerely. Count the words.",
      ],
      EMAIL_MODELS.complaint,
    ),
    keywords: ["complaint email", "about 150 words", "Marks"],
  },
];
