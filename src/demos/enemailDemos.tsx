import { EMAIL_MODELS, type EmailModel } from "../data/enemail";
import type { CastId } from "./enCast";
import { board, ScenePlayer, type BBox, type Beat, type Board, type ELine, type Tone } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Email Writing, told as six short scenes with the English cast. The email is written together in a
 * compose window: each part (header, subject, greeting, body sentences, closing, sign-off) appears in its
 * colour as it is chosen, and the finished email is sent with a little ✈. Every choice allows one attempt
 * and explains why. All lines are quoted from the five model emails in the question bank (A1–A5), looked
 * up by their opening words so they always match the bank.
 * ---------------------------------------------------------------------------------------------- */

type Key = keyof typeof EMAIL_MODELS;
/** Body sentences. A full stop only ends a sentence when a capital letter follows, so "9:30 a.m. today" stays whole. */
const BODY = Object.fromEntries(
  Object.entries(EMAIL_MODELS).map(([k, m]) => [k, m.body.split(/(?<=[.!?])\s+(?=[A-Z“])/)]),
) as Record<Key, string[]>;

function b(model: Key, start: string): string {
  const found = BODY[model].find((s) => s.startsWith(start));
  if (!found) throw new Error(`No sentence in ${model} starting “${start}”`);
  return found;
}
const header = (m: EmailModel) => `Date: ${m.date}\nTo: ${m.to}\nFrom: ${m.from}`;
const signoff = (m: EmailModel) => m.signoff.join("\n");
const L = (text: string, role?: string, tone?: Tone): ELine => ({ text, role, tone });

/** A compose window holding `lines`. */
function mail(lines: ELine[], o: { label?: string; sent?: boolean; boxes?: BBox[] } = {}): Board {
  return { label: o.label, words: [], boxes: o.boxes, email: { lines, sent: o.sent } };
}

/**
 * The first `n` parts of an email, the ones from `from` on rising in (default: only the newest). `next`
 * adds a glowing empty line labelled with the part being asked about.
 */
function upto(parts: ELine[], n: number, o: { label?: string; next?: string; from?: number; sent?: boolean; boxes?: BBox[] } = {}): Board {
  const from = o.from ?? n - 1;
  const lines = parts.slice(0, n).map((l, i) => (i >= from ? { ...l, enter: true } : l));
  if (o.next) lines.push({ text: "____", role: o.next, glow: true });
  return mail(lines, o);
}

/* ----------------------------------------------------------------- 1. Parts of a formal email — the placement cell */

const hr = EMAIL_MODELS.hr;
const HR_PARTS: ELine[] = [
  L(header(hr), "Date · To · From", 1),
  L(`Subject: ${hr.subject}`, "Subject line", 2),
  L(hr.greeting, "Greeting", 3),
  L(b("hr", "I am Ananya"), "Body — introduction", 4),
  L(`${b("hr", "Thank you")} ${b("hr", "I look forward")}`, "Closing", 2),
  L(signoff(hr), "Sign-off", 1),
];
const HR_LABEL = "Ananya’s email to HR (A1)";
const ORDER = ["1st", "2nd", "3rd", "4th", "5th", "6th"];

const BODY_BOXES: BBox[] = [
  { id: "intro", label: "Introduction (who + why)", tone: 1 },
  { id: "details", label: "Details", tone: 2 },
  { id: "reason", label: "Reason", tone: 3 },
  { id: "request", label: "Request", tone: 4 },
];
const JOBS = ["Says who I am or why I am writing", "Gives the exact details I need", "Explains why it matters to me", "Politely asks for an action"];
const HR_BODY: [string, number][] = [
  [b("hr", "I am writing"), 0],
  [b("hr", "I would like to know"), 1],
  [b("hr", "This information is important"), 2],
  [b("hr", "I would be grateful"), 3],
];
/** The HR email body: the first `done` sentences sorted (colour + job), sentence `done` glowing. */
function hrBody(done: number, asking: boolean): Board {
  const lines: ELine[] = [L(`Subject: ${hr.subject}`), L(hr.greeting)];
  HR_BODY.forEach(([s, job], i) => {
    if (i < done) lines.push({ ...L(s, BODY_BOXES[job].label, (job + 1) as Tone), enter: i === done - 1 });
    else if (i === done && asking) lines.push({ text: s, glow: true });
  });
  return mail(lines, { label: "The body, sentence by sentence", boxes: BODY_BOXES });
}

const slotAsk = (who: CastId, n: number, text: string, right: string, wrong: string[], why: string): Beat => ({
  ask: who,
  text,
  options: [right, ...wrong],
  answer: 0,
  why,
  then: upto(HR_PARTS, n + 1, { label: HR_LABEL, next: ORDER[n + 1] }),
});

const PARTS_SCRIPT: Beat[] = [
  { say: "rao", text: "Ananya joined in July and wants to ask HR about her medical insurance. Let’s write her formal email together, part by part.", board: upto(HR_PARTS, 0, { label: HR_LABEL, next: "1st" }) },
  slotAsk("priya", 0, "What goes first — when it is sent, to whom, and from whom?", header(hr), [`Subject: ${hr.subject}`, hr.greeting], "Date, To, From come first: when it is sent, the receiver and the sender (name and role)."),
  slotAsk("kiran", 1, "2nd: the purpose of the email in a few words?", `Subject: ${hr.subject}`, [hr.greeting, signoff(hr)], "The subject line gives the purpose before the reader opens the email."),
  slotAsk("rao", 2, "3rd: how do we greet HR?", hr.greeting, [signoff(hr), b("hr", "Thank you")], "Dear Sir/Madam, is the formal greeting when you do not know the name."),
  slotAsk("priya", 3, "4th: the body opens with…", b("hr", "I am Ananya"), [b("hr", "I look forward"), b("hr", "Thank you")], "The body begins with a short introduction: who I am."),
  slotAsk("kiran", 4, "5th: the closing line?", `${b("hr", "Thank you")} ${b("hr", "I look forward")}`, [b("hr", "I am Ananya"), hr.greeting], "A thank-you line and a request for a response close the body."),
  {
    ask: "rao",
    text: "And last, the sign-off?",
    options: [signoff(hr), header(hr), `Subject: ${hr.subject}`],
    answer: 0,
    why: "Yours sincerely, then name and designation.",
    then: upto(HR_PARTS, 6, { label: HR_LABEL }),
  },
  { say: "kiran", mood: "happy", text: "Date, To, From → Subject → Greeting → Body → Closing → Sign-off. Now the body: every sentence has a job.", board: hrBody(0, true) },
  ...HR_BODY.map(([, job], i): Beat => ({
    ask: (["priya", "rao", "kiran", "priya"] as const)[i],
    text: i === 0 ? "What does this sentence do in the body?" : "And this one?",
    options: JOBS,
    answer: job,
    why: [
      "I am writing to … states the purpose of the email.",
      "Coverage, hospitals and dependants: the exact details she needs.",
      "This information is important because … gives the reason.",
      "I would be grateful if you could … politely asks for an action.",
    ][i],
    board: i === 0 ? undefined : hrBody(i, true),
    then: hrBody(i + 1, false),
  })),
  {
    say: "priya",
    mood: "happy",
    text: "Introduction → details → reason → request. Every part in its place. Send! ✈",
    board: mail([L(header(hr)), L(`Subject: ${hr.subject}`), L(hr.greeting), L(hr.body), L(signoff(hr))], { label: HR_LABEL, sent: true }),
  },
];

export function EmailPartsDemo() {
  return (
    <ScenePlayer
      topicId="enemail"
      conceptId="en-em-parts"
      title="Write a formal email, part by part"
      place="placement"
      time="11:00 am"
      cast={["rao", "priya", "kiran"]}
      script={PARTS_SCRIPT}
      end={{ who: "kiran", great: "Header, subject, greeting, body, closing, sign-off — sent in the right order!", keep: "Remember the order top to bottom, and give every body sentence a job. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "The From line gives…", options: ["the sender (name and role)", "the receiver"], answer: 0, explain: "Date, To, From — when it is sent, the receiver and the sender (name and role)." },
        { kind: "choice", prompt: "What comes after “Yours sincerely,”?", options: ["Name and designation", "The subject"], answer: 0, explain: "A thank-you line, Yours sincerely, name and designation." },
        { kind: "choice", prompt: "The body contains…", options: ["introduction, details, reason and request", "only the date"], answer: 0, explain: "Greeting and body — Dear Sir/Madam, then introduction, details, reason and request." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Subject lines — the canteen */

const SUBJECT_BOXES: BBox[] = [
  { id: "good", label: "Good: short, specific, states the purpose", tone: 1 },
  { id: "vague", label: "Too vague", tone: 3 },
];
const subj = (line: string, source: string, state?: "good" | "vague") =>
  mail([state ? L(`Subject: ${line}`, state === "good" ? "Good subject line" : "Too vague", state === "good" ? 1 : 3) : { text: `Subject: ${line}`, role: "Subject", glow: true }], {
    label: source,
    boxes: SUBJECT_BOXES,
  });
const TEST = ["Yes: short, specific, states the purpose", "No: too vague — it could be about anything"];

function subjectAsk(who: "meera" | "arjun" | "ravi", line: string, source: string, good: boolean, why: string, text: string): Beat {
  return {
    ask: who,
    text,
    options: TEST,
    answer: good ? 0 : 1,
    why: good ? `${why} It names the exact topic in a few words.` : `${why} Not vague like “Hello” or “Request”: a good subject is short and specific.`,
    board: subj(line, source),
    then: subj(line, source, good ? "good" : "vague"),
  };
}

const complaint = EMAIL_MODELS.complaint;
const SUBJECT_SCRIPT: Beat[] = [
  { say: "meera", text: "A subject line is the short title of an email. It tells the reader the purpose before they even open it." },
  { say: "arjun", text: "So it should be short and specific — about 4–8 words. Let’s test the ones in our notes." },
  subjectAsk("ravi", "Hello", "F2", false, "Hello is a greeting: it says nothing about the purpose.", "First one: “Hello”. Would the reader know the purpose?"),
  subjectAsk("meera", "Request for Leave on 20 October", "F1", true, "It says what is asked for (leave) and when.", "“Request for Leave on 20 October” — good or vague?"),
  subjectAsk("arjun", "Request", "F2", false, "Request for what? The purpose is missing.", "Just “Request”?"),
  subjectAsk("ravi", "Urgent: Project Server Down Before Client Demo", "A2", true, "It names the problem and why it matters.", "Sneha’s email to IT. Good or vague?"),
  {
    ask: "meera",
    text: "It starts with Urgent. Is that word justified here?",
    options: ["Yes: the matter is truly urgent", "No: it is not urgent"],
    answer: 0,
    why: "The server is down one day before a client demo: truly urgent. Add Urgent only when the matter is truly urgent.",
  },
  subjectAsk("arjun", "Request for Information about the Hostel Fee Refund Policy", "F2 example", true, "It names exactly which information is wanted.", "And the example from F2?"),
  {
    say: "ravi",
    text: "Now Aditi’s complaint: the air conditioner and projector in Seminar Hall 2 are not working.",
    board: mail([L(`To: ${complaint.to}`), { text: "Subject: ____", role: "Subject", glow: true }], { label: "A5 — complaint" }),
  },
  {
    ask: "ravi",
    text: "Which subject line names the problem and the place?",
    options: [complaint.subject, "Problem", "Hello Sir"],
    answer: 0,
    why: "Write a Subject naming the problem and place.",
    then: mail([L(`To: ${complaint.to}`), { ...L(`Subject: ${complaint.subject}`, "Problem + place", 1), enter: true }], { label: "A5 — complaint" }),
  },
  {
    say: "meera",
    mood: "happy",
    text: "The problem and the place in a few words. The Facilities Manager knows the purpose before opening it. Send! ✈",
    board: mail([L(`To: ${complaint.to}`), L(`Subject: ${complaint.subject}`, "Problem + place", 1)], { label: "A5 — complaint", sent: true }),
  },
];

export function SubjectLineDemo() {
  return (
    <ScenePlayer
      topicId="enemail"
      conceptId="en-em-subject"
      title="Would the reader know the purpose?"
      place="canteen"
      time="1:15 pm"
      cast={["meera", "arjun", "ravi"]}
      script={SUBJECT_SCRIPT}
      end={{ who: "arjun", great: "Short, specific, purpose first — and Urgent only when it truly is!", keep: "Before you send, ask: would the reader know the purpose from the subject alone? Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A subject line is…", options: ["the short title of an email", "the first line of the body"], answer: 0, explain: "It tells the reader the purpose of the email before they open it." },
        { kind: "choice", prompt: "When may you add Urgent?", options: ["Only when the matter is truly urgent", "Always, to get a quick reply"], answer: 0, explain: "It may add Urgent only when the matter is truly urgent." },
        { kind: "choice", prompt: "Which is vague?", options: ["Hello", "Request for Leave on 20 October"], answer: 0, explain: "Not vague like “Hello” or “Request”." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Request / enquiry email (A4) — the placement cell */

const p = EMAIL_MODELS.placement;
const pl = (s: string) => b("placement", s);
const P_PARTS: ELine[] = [
  L(header(p), "Date · To · From"),
  L(`Subject: ${p.subject}`, "Subject", 1),
  L(p.greeting, "Greeting", 2),
  L(pl("I am Rohan"), "Introduction", 3),
  L(pl("I saw the notice"), "Purpose", 3),
  L(pl("I would like to know the eligibility"), "Specific details", 4),
  L(pl("I would also like"), "One more question", 4),
  L(pl("This information is important"), "Reason", 1),
  L(`${pl("I would be grateful")} ${pl("Thank you for your time")} ${pl("I look forward")}`, "Polite closing", 2),
  L(signoff(p), "Sign-off", 3),
];
const P_LABEL = "Rohan’s enquiry (A4)";
const P_NEXT = ["Subject","Greeting", "Introduction", "Purpose", "Specific details", "One more question", "Reason", "Polite closing", "Sign-off"];
const P_ASKS: [string, string, string[], string][] = [
  ["The header is ready. Which subject line?", `Subject: ${p.subject}`, ["Subject: Internship", "Subject: Urgent!!!"], "A clear subject states the purpose: Request for Details of the Upcoming Internship Drive."],
  ["The greeting?", p.greeting, ["Hi Placement Cell,", "Yours sincerely,"], "Dear Sir/Madam, is formal when you do not know the name."],
  ["Introduce Rohan: name, branch, year.", pl("I am Rohan"), [b("complaint", "I am Aditi"), pl("I would also like")], "Name, branch and year tell the reader who is asking."],
  ["Where he heard about it, and his purpose?", pl("I saw the notice"), [pl("This information"), b("leave", "I am writing to request leave")], "Mention where you heard about the drive and state your purpose."],
  ["The specific details he needs?", pl("I would like to know the eligibility"), [pl("Thank you for your time"), b("hr", "I would like to know the coverage")], "Eligibility, deadline, documents, selection stages, stipend: one clear sentence. The coverage sentence belongs to the HR email."],
  ["One more specific question?", pl("I would also like"), [pl("I am Rohan"), pl("I look forward")], "Whether first-year students can apply: a precise question."],
  ["Why does the information matter to him?", pl("This information is important"), [pl("I saw the notice"), b("it", "This issue is seriously")], "This information is important because … gives the reason."],
  ["A polite request and closing?", `${pl("I would be grateful")} ${pl("Thank you for your time")} ${pl("I look forward")}`, ["Send the details fast.", pl("I would also like")], "I would be grateful if you could … then thank the reader and request a reply."],
  ["And the sign-off?", signoff(p), ["Thanks, Rohan", "Regards"], "Yours sincerely, then name and designation (branch and year)."],
];
const P_WHO = ["meera", "kiran", "rao", "meera", "kiran", "rao", "meera", "kiran", "rao"] as const;

const REQUEST_SCRIPT: Beat[] = [
  { say: "rao", text: "Rohan Das, first-year B.Tech CSE, saw the notice about the November internship drive. He needs details from the Placement Cell.", board: upto(P_PARTS, 1, { label: P_LABEL, from: 0, next: P_NEXT[0] }) },
  { say: "meera", text: "An enquiry asks for specific information politely. The reader should know exactly what he needs after one reading." },
  ...P_ASKS.map(([text, right, wrong, why], i): Beat => ({
    ask: P_WHO[i],
    text,
    options: [right, ...wrong],
    answer: 0,
    why,
    then: upto(P_PARTS, i + 2, { label: P_LABEL, next: P_NEXT[i + 1] }),
  })),
  {
    say: "kiran",
    mood: "happy",
    text: "Subject, greeting, introduction, purpose, details, reason, polite closing, sign-off — 150 words. Send! ✈",
    board: upto(P_PARTS, P_PARTS.length, { label: P_LABEL, from: 99, sent: true }),
  },
  { say: "rao", mood: "happy", text: "Marks: format and subject (1), introduction and purpose (1), specific details and reason (2), polite closing, grammar and mechanics (1)." },
];

export function RequestEmailDemo() {
  return (
    <ScenePlayer
      topicId="enemail"
      conceptId="en-em-request"
      title="Build an enquiry email, line by line"
      place="placement"
      time="3:00 pm"
      cast={["rao", "meera", "kiran"]}
      script={REQUEST_SCRIPT}
      end={{ who: "meera", great: "Clear subject, specific questions, a reason and a polite close — enquiry sent!", keep: "Name exactly what you need and why it matters. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A request email needs…", options: ["a reason why the information is important", "no introduction"], answer: 0, explain: "Introduction, specific questions, a reason and a polite closing." },
        { kind: "choice", prompt: "When a request email is marked out of 5, “relevant details and reason” carries…", options: ["2 marks", "1 mark"], answer: 0, explain: "Subject and format (1), introduction and purpose (1), relevant details and reason (2), polite closing, grammar and mechanics (1)." },
        { kind: "choice", prompt: "An enquiry email should let the reader…", options: ["know exactly what you need after one reading", "guess what you need"], answer: 0, explain: "The reader should know exactly what you need after one reading." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Urgent email (A2) — formal tone, in the lab */

const itm = EMAIL_MODELS.it;
const it = (s: string) => b("it", s);
const INFORMAL = ["Hey IT,", "The server is dead.", "Fix this fast!", "Thanks"];
const FORMAL = [itm.greeting, "Our team’s shared project server has been unreachable.", it("Kindly treat"), it("Thank you for your quick support")];

/** Sneha's draft with the first `n` lines made formal (the newest swapping in) and line `n` glowing. */
function draft(n: number, asking: boolean): Board {
  const lines = INFORMAL.map((inf, i): ELine => {
    if (i < n) return { text: FORMAL[i], tone: 1, role: "Formal", ...(i === n - 1 ? { was: inf } : {}) };
    return i === n && asking ? { text: inf, role: "Informal", glow: true } : { text: inf };
  });
  return mail(lines, { label: n === 4 ? "Formal version" : "Sneha’s first draft" });
}

const IT_PARTS: ELine[] = [
  L(`Subject: ${itm.subject}`, "Subject", 1),
  L(itm.greeting),
  L(it("I am Sneha")),
  L(it("Since 9:30 a.m."), "Problem: what, since when, error", 2),
  L(it("I have already"), "Steps already tried", 3),
  L(`${it("This issue is seriously")} ${it("At present")}`, "Impact", 4),
  L(`${it("Kindly treat")} ${it("Please let me know")}`, "Request", 1),
  L(`${it("Thank you for your quick support")}\n${signoff(itm)}`),
];
const IT_LABEL = "Email to the IT Helpdesk (A2)";

const TONE_SCRIPT: Beat[] = [
  { say: "rao", text: "Sneha’s team server went down one day before a client demo. In a panic, she typed this…", board: draft(0, false) },
  { say: "arjun", text: "It’s urgent, but it must still be polite and formal. Let’s fix it line by line." },
  ...[
    ["“Hey IT,” — the formal greeting is:", ["Hi guys,", "Yours sincerely,"], "Dear IT Support Team, is formal and names the team."],
    ["“The server is dead.” — the formal description is:", ["The server is totally gone.", "Kindly treat this as urgent."], "Exact, calm wording: what is unreachable."],
    ["“Fix this fast!” — the formal request is:", ["Fix it now!!", "Please let me know if you need any further details."], "Kindly … at the earliest: urgent but polite."],
    ["“Thanks” — the formal thank-you is:", ["Thx", itm.greeting], "A complete, polite thank-you line."],
  ].map(([text, wrong, why], i): Beat => ({
    ask: (["priya", "arjun", "rao", "priya"] as const)[i],
    text: text as string,
    options: [FORMAL[i], ...(wrong as string[])],
    answer: 0,
    why: why as string,
    board: i === 0 ? draft(0, true) : undefined,
    then: draft(i + 1, i < 3),
  })),
  { say: "priya", mood: "happy", text: "Urgent, but still polite and formal. Now the full email, in the right order.", board: upto(IT_PARTS, 0, { label: IT_LABEL, next: "Subject" }) },
  {
    ask: "arjun",
    text: "The subject line?",
    options: [`Subject: ${itm.subject}`, "Subject: Help", "Subject: Server"],
    answer: 0,
    why: "The subject includes the word Urgent and the problem.",
    then: upto(IT_PARTS, 3, { label: IT_LABEL, from: 0, next: "Problem" }),
  },
  {
    ask: "rao",
    text: "She has greeted the team and introduced herself. Now describe the problem — what, since when, the error:",
    options: [it("Since 9:30 a.m."), it("This issue is seriously"), "The server is dead since morning."],
    answer: 0,
    why: "Describe the problem exactly: what happened, since when, and the error message.",
    then: upto(IT_PARTS, 4, { label: IT_LABEL, next: "Steps tried" }),
  },
  {
    ask: "priya",
    text: "Next, the steps she already tried?",
    options: [it("I have already"), it("Kindly treat"), it("I am Sneha")],
    answer: 0,
    why: "List the steps you already tried, so the helpdesk does not repeat them.",
    then: upto(IT_PARTS, 5, { label: IT_LABEL, next: "Impact" }),
  },
  {
    ask: "arjun",
    text: "The impact on the team’s work?",
    options: [`${it("This issue is seriously")} ${it("At present")}`, it("I have already"), "Our demo is tomorrow!!"],
    answer: 0,
    why: "Explain the impact (the client demo, team members blocked).",
    then: upto(IT_PARTS, 6, { label: IT_LABEL, next: "Request" }),
  },
  {
    ask: "rao",
    text: "And the request, offering more details?",
    options: [`${it("Kindly treat")} ${it("Please let me know")}`, it("Since 9:30 a.m."), "Fix this fast."],
    answer: 0,
    why: "Request immediate resolution and offer more details.",
    then: upto(IT_PARTS, 7, { label: IT_LABEL }),
  },
  {
    say: "priya",
    mood: "happy",
    text: "Thank them, sign off… Send! ✈ Problem → steps tried → impact → request. Steps taken and impact carry 2 of the 5 marks.",
    board: upto(IT_PARTS, 8, { label: IT_LABEL, sent: true }),
  },
];

export function ToneDemo() {
  return (
    <ScenePlayer
      topicId="enemail"
      conceptId="en-em-urgent"
      title="Urgent, but still polite"
      place="lab"
      time="9:45 am"
      cast={["rao", "arjun", "priya"]}
      script={TONE_SCRIPT}
      end={{ who: "arjun", great: "Calm, exact and formal — the helpdesk knows what broke, what you tried and why it matters!", keep: "Urgent never means rude: say Kindly … at the earliest. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "The urgent subject line should include…", options: ["the word Urgent and the problem", "only the word Help"], answer: 0, explain: "Write a Subject that includes the word Urgent and the problem." },
        { kind: "choice", prompt: "Why list the steps you already tried?", options: ["So the helpdesk does not repeat them", "To make it longer"], answer: 0, explain: "List the steps you already tried, so the helpdesk does not repeat them." },
        { kind: "choice", context: "Sneha writes an urgent email to the IT helpdesk: her team’s shared project server has been unreachable since morning, one day before a client demo.", prompt: "Which line in her email shows the impact?", options: ["Our client demo is scheduled for tomorrow at 11 a.m.", "Dear IT Support Team,"], answer: 0, explain: "The impact is how the problem hurts the work: the client demo is tomorrow and team members are blocked. “Dear IT Support Team,” is only the greeting." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Leave request (A3) — the hostel */

const lv = EMAIL_MODELS.leave;
const l = (s: string) => b("leave", s);
const LEAVE_BOXES: BBox[] = [
  { id: "dates", label: "Dates and reason", tone: 1 },
  { id: "work", label: "Work plan (responsibility)", tone: 2 },
  { id: "request", label: "Polite request", tone: 3 },
];
const LEAVE_JOBS = ["Gives the exact dates and the reason", "Shows how work will be handled (responsibility)", "Politely asks for approval or thanks"];
const LEAVE_BODY: [string, number, string][] = [
  [l("I am writing to request leave"), 0, "Two days, 20 and 21 October 2026, for my sister’s wedding in Warangal."],
  [l("I will complete"), 1, "The pending module reviews will be finished before the leave."],
  [l("My colleague, Divya"), 1, "Someone will handle urgent queries, and files have been handed over."],
  [l("I have also updated"), 1, "The tracker lets the team see the task details."],
  [l("I will also be available"), 1, "Mention that you can be reached in an emergency."],
  [l("I kindly request"), 2, "It politely asks the manager to approve the leave."],
];
const LEAVE_LABEL = "Kiran’s leave email (A3)";
const leaveTop = (subject?: boolean, greeting?: boolean): ELine[] => [
  L(`To: ${lv.to}\nFrom: ${lv.from}`),
  subject ? L(`Subject: ${lv.subject}`, "Subject", 1) : { text: "Subject: ____", role: "Subject", glow: true },
  ...(subject ? [greeting ? L(lv.greeting, "Greeting", 2) : { text: "____", role: "Greeting", glow: true }] : []),
];
/** The body with the first `done` sentences sorted and sentence `done` glowing. */
function leaveBody(done: number, asking: boolean): Board {
  const lines: ELine[] = [L(`Subject: ${lv.subject}`), L(lv.greeting), L(l("I am Kiran"))];
  LEAVE_BODY.forEach(([s, job], i) => {
    if (i < done) lines.push({ ...L(s, LEAVE_BOXES[job].label, (job + 1) as Tone), enter: i === done - 1 });
    else if (i === done && asking) lines.push({ text: s, glow: true });
    if (i === 0 && i < done) lines.push(L(l("The family functions")));
  });
  return mail(lines, { label: LEAVE_LABEL, boxes: LEAVE_BOXES });
}

const LEAVE_SCRIPT: Beat[] = [
  { say: "kiran", text: "My sister’s wedding is in Warangal on 20 and 21 October. I need to email Mr. Iyer, my team manager, for leave.", board: mail(leaveTop(), { label: LEAVE_LABEL }) },
  { say: "meera", text: "A leave email gives the dates and reason clearly — and shows responsibility: how your work will be managed." },
  {
    ask: "ravi",
    text: "Which subject line fits?",
    options: [`Subject: ${lv.subject}`, "Subject: Leave", "Subject: Urgent: Wedding"],
    answer: 0,
    why: "Write a Subject with the leave dates.",
    then: mail(leaveTop(true), { label: LEAVE_LABEL }),
  },
  {
    ask: "meera",
    text: "How should Kiran greet the manager?",
    options: [lv.greeting, "Hey Suresh,", "Dear Sir/Madam,"],
    answer: 0,
    why: "We know the manager’s name, so Dear Mr. Iyer, is the polite choice.",
    then: mail(leaveTop(true, true), { label: LEAVE_LABEL }),
  },
  { say: "kiran", mood: "happy", text: "Now my body sentences. What job does each one do?", board: leaveBody(0, true) },
  ...LEAVE_BODY.map(([, job, why], i): Beat => ({
    ask: (["ravi", "meera", "ravi", "meera", "ravi", "meera"] as const)[i],
    text: i === 0 ? "What does this sentence do?" : "And this one?",
    options: LEAVE_JOBS,
    answer: job,
    why,
    board: i === 0 ? undefined : leaveBody(i, true),
    then: leaveBody(i + 1, false),
  })),
  { say: "meera", mood: "happy", text: "Look — four sentences about the work plan. That’s responsibility. Reason and work plan carry 2 marks." },
  {
    say: "kiran",
    mood: "happy",
    text: "Thank you for your understanding and support. Yours sincerely… Send! ✈",
    board: mail([L(header(lv)), L(`Subject: ${lv.subject}`), L(lv.greeting), L(lv.body), L(signoff(lv))], { label: LEAVE_LABEL, sent: true }),
  },
];

export function EmailCounterDemo() {
  return (
    <ScenePlayer
      topicId="enemail"
      conceptId="en-em-leave"
      title="Leave email: dates, reason and a work plan"
      place="hostel"
      time="8:30 pm"
      cast={["kiran", "meera", "ravi"]}
      script={LEAVE_SCRIPT}
      end={{ who: "ravi", great: "Dates, reason, a solid work plan and a polite request — leave email sent!", keep: "Show how your work will be handled while you are away. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A leave email must show responsibility by…", options: ["explaining how work will be managed", "using the word Urgent"], answer: 0, explain: "It must give the dates and reason clearly and show responsibility by explaining how work will be managed." },
        { kind: "choice", context: "Kiran emails his team manager, Mr. Iyer, asking for leave on 20 and 21 October 2026 for his sister’s wedding in Warangal.", prompt: "Which subject line fits Kiran’s leave email?", options: ["Request for Leave on 20 and 21 October 2026", "Leave"], answer: 0, explain: "Write a Subject with the purpose and the leave dates (20 and 21 October 2026); “Leave” alone is vague." },
        { kind: "choice", prompt: "When a leave email is marked out of 5, “reason and work plan” carries…", options: ["2 marks", "1 mark"], answer: 0, explain: "Format and subject (1), clear purpose and dates (1), reason and work plan (2), polite request, grammar and mechanics (1)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 6. Complaint email (A5) — the classroom */

const c = (s: string) => b("complaint", s);
const OPENING = "I am writing to report that [the air conditioner and the projector] in [Seminar Hall 2] have not been working [since Monday].";
const DETAIL_BOXES: BBox[] = [
  { id: "what", label: "What", tone: 1 },
  { id: "where", label: "Where", tone: 2 },
  { id: "since", label: "Since when", tone: 3 },
];
const DKEYS = ["the air conditioner and the projector", "Seminar Hall 2", "since Monday"];
const DIDS = ["what", "where", "since"];
/** The opening sentence with the first `n` details boxed and detail `n` (if asking) still plain. */
const opening = (n: number) =>
  board(OPENING, { label: "Aditi’s complaint (A5) — opening", boxes: DETAIL_BOXES, marks: Object.fromEntries(DKEYS.slice(0, n).map((k, i) => [k, { box: DIDS[i] }])) });

const C_BOXES: BBox[] = [
  { id: "describe", label: "Clear description", tone: 1 },
  { id: "impact", label: "Impact", tone: 2 },
  { id: "request", label: "Request with a date", tone: 3 },
];
const C_JOBS = ["Describes the fault exactly", "Shows the effect on classes or events", "Asks for a clear action by a date"];
const C_BODY: [string, number, string][] = [
  [c("The air conditioner makes"), 0, "Loud noise, does not cool, switches off after a few minutes: exact faults."],
  [c("Because of these problems"), 1, "Uncomfortable classes and slides that could not be shown: the effect."],
  [c("Our department has also planned"), 1, "An upcoming event (guest lecture on 14 October) raises the impact."],
];
const C_LABEL = "Aditi’s complaint (A5)";
function cBody(done: number, asking: boolean, request?: "ask" | "done"): Board {
  const lines: ELine[] = [L(`Subject: ${complaint.subject}`), L(complaint.greeting), L(c("I am writing to report"))];
  C_BODY.forEach(([s, job], i) => {
    if (i < done) lines.push({ ...L(s, C_BOXES[job].label, (job + 1) as Tone), enter: i === done - 1 });
    else if (i === done && asking) lines.push({ text: s, glow: true });
  });
  if (request === "ask") lines.push({ text: "____", role: "Request", glow: true });
  if (request === "done") lines.push({ ...L(c("Kindly arrange"), C_BOXES[2].label, 3), enter: true });
  return mail(lines, { label: C_LABEL, boxes: C_BOXES });
}

const COMPLAINT_SCRIPT: Beat[] = [
  { say: "meera", text: "As class rep, I have to write to the Facilities Manager. The AC and projector in Seminar Hall 2 keep failing.", board: opening(0) },
  { say: "rao", text: "A complaint reports a problem firmly but politely and asks for a clear action. First, exact details: what, where, since when." },
  {
    ask: "arjun",
    text: "In Meera’s opening sentence — what is not working?",
    options: ["The air conditioner and the projector", "The seminar hall door", "The Wi-Fi"],
    answer: 0,
    why: "Name each fault exactly.",
    then: opening(1),
  },
  { ask: "rao", text: "Where?", options: ["Seminar Hall 2", "The library", "Section B classroom"], answer: 0, why: "The exact place helps the team find it.", then: opening(2) },
  {
    ask: "arjun",
    text: "Since when?",
    options: ["Since Monday", "Since last year", "It does not say"],
    answer: 0,
    why: "Since when the problem has existed shows how long it has gone on.",
    then: opening(3),
  },
  { say: "meera", mood: "happy", text: "All three exact details in one sentence! Now the rest of the body.", board: cBody(0, true) },
  ...C_BODY.map(([, job, why], i): Beat => ({
    ask: (["rao", "arjun", "rao"] as const)[i],
    text: i === 0 ? "What does this sentence do?" : "And this one?",
    options: C_JOBS,
    answer: job,
    why,
    board: i === 0 ? undefined : cBody(i, true),
    then: cBody(i + 1, false, i === C_BODY.length - 1 ? "ask" : undefined),
  })),
  {
    ask: "arjun",
    text: "Last, the request. Which one is firm but polite, with a clear date?",
    options: [c("Kindly arrange"), "Fix it whenever.", "Repair everything right now!!"],
    answer: 0,
    why: "Request repair by a specific date (before 13 October), politely: Kindly arrange …",
    then: cBody(3, false, "done"),
  },
  {
    say: "meera",
    mood: "happy",
    text: "Firm (a date), polite (Kindly). Impact and request with a date carry 2 marks. Send! ✈",
    board: mail([L(header(complaint)), L(`Subject: ${complaint.subject}`), L(complaint.greeting), L(complaint.body), L(signoff(complaint))], { label: C_LABEL, sent: true }),
  },
];

export function ComplaintEmailDemo() {
  return (
    <ScenePlayer
      topicId="enemail"
      conceptId="en-em-complaint"
      title="Complaint email: exact details, firm but polite"
      place="classroom"
      time="4:10 pm"
      cast={["meera", "arjun", "rao"]}
      script={COMPLAINT_SCRIPT}
      end={{ who: "rao", great: "What, where, since when, the impact and a dated request — firm but polite!", keep: "Exact details and a clear date get things fixed. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A complaint email should be…", options: ["firm but polite", "angry", "vague"], answer: 0, explain: "A complaint email reports a problem firmly but politely and asks for a clear action." },
        { kind: "choice", prompt: "Which detail is needed?", options: ["Since when the problem has existed", "Your favourite subject"], answer: 0, explain: "Exact details: what, where, since when." },
        { kind: "choice", prompt: "Which request is better?", options: ["Kindly arrange the repairs before 13 October.", "Fix it whenever."], answer: 0, explain: "Request repair by a specific date." },
      ]}
    />
  );
}
