import { useState, type ReactNode } from "react";
import { DemoFrame, Readout } from "../components/DemoControls";
import { EMAIL_MODELS, emailText, type EmailModel } from "../data/enemail";
import { Checklist, Verdict, WordMeter, countWords } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";

/* ----------------------------------------------------------------- shared: the mail window */

type PartKey = "date" | "to" | "from" | "subject" | "greeting" | "body" | "closing" | "signoff";

function splitClosing(body: string) {
  const at = body.search(/(Please let me know|I kindly request|Thank you)/);
  return at > 0 ? { main: body.slice(0, at).trim(), closing: body.slice(at).trim() } : { main: body, closing: "" };
}

function MailWindow({
  model,
  active,
  onPart,
  states = {},
  placeholder = {},
}: {
  model: { date: string; to: string; from: string; subject: string; greeting: string; body: string; closing?: string; signoff: string[] };
  active?: PartKey | null;
  onPart?: (part: PartKey) => void;
  states?: Partial<Record<PartKey, "ok" | "bad">>;
  placeholder?: Partial<Record<PartKey, boolean>>;
}) {
  const part = (key: PartKey, content: ReactNode, className = "") => {
    const cls = ["en-mail-part", className, active === key ? "is-active" : "", states[key] ? `is-${states[key]}` : "", placeholder[key] ? "is-empty" : ""].filter(Boolean).join(" ");
    return onPart ? (
      <span role="button" tabIndex={0} className={cls} onClick={() => onPart(key)} onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPart(key);
        }
      }}>
        {content}
      </span>
    ) : (
      <span className={cls}>{content}</span>
    );
  };
  return (
    <div className="en-mail" role="group" aria-label="Email">
      <div className="en-mail-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>New message</span>
      </div>
      <div className="en-mail-head">
        {part("date", <><b>Date:</b> {model.date}</>)}
        {part("to", <><b>To:</b> {model.to}</>)}
        {part("from", <><b>From:</b> {model.from}</>)}
        {part("subject", <><b>Subject:</b> {model.subject}</>, "is-subject")}
      </div>
      <div className="en-mail-body">
        {part("greeting", model.greeting)}
        {part("body", model.body)}
        {model.closing != null ? part("closing", model.closing) : null}
        {part("signoff", model.signoff.map((line, index) => <span key={index} className="en-mail-line">{line}</span>))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- 1. Email parts */

const PART_INFO: Record<PartKey, { label: string; job: string }> = {
  date: { label: "Date", job: "When it is sent." },
  to: { label: "To", job: "The receiver." },
  from: { label: "From", job: "The sender (name and role)." },
  subject: { label: "Subject", job: "The purpose in a few words, e.g. Request for Leave on 20 October." },
  greeting: { label: "Greeting", job: "A formal greeting: Dear Sir/Madam, or the person’s name." },
  body: { label: "Body", job: "Introduction, details, reason and request." },
  closing: { label: "Closing", job: "A thank-you line (and a request for a reply)." },
  signoff: { label: "Sign-off", job: "Yours sincerely, name and designation." },
};
const PART_KEYS = Object.keys(PART_INFO) as PartKey[];
const MODEL_LABEL: Record<keyof typeof EMAIL_MODELS, string> = { hr: "HR request", it: "IT urgent", leave: "Leave", placement: "Placement enquiry", complaint: "Complaint" };

const PARTS_PREDICT: PredictSpec = {
  question: "Where does “Yours sincerely,” go?",
  options: ["At the top, before the greeting", "In the sign-off, before the name and designation"],
  answer: 1,
  explain: "Closing and sign-off — a thank-you line, Yours sincerely, name and designation.",
};

export function EmailPartsDemo() {
  const [which, setWhich] = useState<keyof typeof EMAIL_MODELS>("hr");
  const [active, setActive] = useState<PartKey | null>("subject");
  const [target, setTarget] = useState(0);
  const [found, setFound] = useState<Record<string, boolean>>({});
  const [miss, setMiss] = useState<PartKey | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const model = EMAIL_MODELS[which];
  const split = splitClosing(model.body);
  const view = { ...model, body: split.main, closing: split.closing };
  const want = PART_KEYS[target % PART_KEYS.length];
  const score = Object.keys(found).length;

  function tap(part: PartKey) {
    setActive(part);
    if (part === want) {
      setFound({ ...found, [want]: true });
      setMiss(null);
      setTarget((value) => value + 1);
    } else setMiss(part);
  }

  return (
    <>
      <DemoFrame
        title="Tap each part of the email"
        caption="A model email from the question bank. Tap any part to see what it does. To practise, find the part named under “Find”."
        controls={
          <>
            <Chips label="Model email" options={Object.entries(MODEL_LABEL).map(([value, label]) => ({ value, label }))} value={which} onChange={(value) => setWhich(value as keyof typeof EMAIL_MODELS)} />
            <p className="en-sign">
              <span className="field-label">Find</span> <strong>{PART_INFO[want].label}</strong>
            </p>
            <Readout>{`${score} of ${PART_KEYS.length} parts found`}</Readout>
            <PredictHint spec={PARTS_PREDICT} guess={guess} onGuess={setGuess} revealed={active === "signoff"} />
          </>
        }
        footer={<PromptPanel label={active ? PART_INFO[active].label : "Email"} code={active ? `${PART_INFO[active].label} — ${PART_INFO[active].job}` : emailText(model)} highlights={active ? [PART_INFO[active].label] : []} />}
      >
        <MailWindow model={view} active={active} onPart={tap} states={miss ? { [miss]: "bad" } : active && found[active] ? { [active]: "ok" } : {}} />
        <Verdict ok={miss ? false : active && found[active] ? true : null}>
          {miss ? `That is the ${PART_INFO[miss].label}. Find the ${PART_INFO[want].label}.` : active ? `${PART_INFO[active].label}: ${PART_INFO[active].job}` : "Tap a part."}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enemail"
        conceptId="en-em-parts"
        revealed={score > 0}
        items={[
          { kind: "choice", prompt: "The From line gives…", options: ["the sender (name and role)", "the receiver"], answer: 0, explain: "Date, To, From — when it is sent, the receiver and the sender (name and role)." },
          { kind: "choice", prompt: "What comes after “Yours sincerely,”?", options: ["Name and designation", "The subject"], answer: 0, explain: "A thank-you line, Yours sincerely, name and designation." },
          { kind: "choice", prompt: "The body contains…", options: ["introduction, details, reason and request", "only the date"], answer: 0, explain: "Greeting and body — Dear Sir/Madam, then introduction, details, reason and request." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Subject line checker */

const SUBJECTS = ["Hello", "Request", "Request for Information about the Hostel Fee Refund Policy", "Urgent: Project Server Down Before Client Demo", "Request for Leave on 20 and 21 October 2026", "Problem"];
const VAGUE = /^(hello|hi|hey|request|problem|help|query|urgent|leave|information|regarding|important)[.!]*$/i;
const PURPOSE = /\b(request|repair|enquiry|information|details|leave|report|complaint|application|down|not working|refund|approval|support)\b/i;

function judge(subject: string) {
  const words = countWords(subject);
  const vague = VAGUE.test(subject.trim());
  // "About 4–8 words": the bank’s own examples run to 9 words, so 9 still counts.
  const short = words >= 4 && words <= 9;
  const purpose = !vague && words >= 3 && PURPOSE.test(subject);
  return { words, vague, short, purpose };
}

const SUBJECT_PREDICT: PredictSpec = {
  question: "Is “Request” a good subject line?",
  options: ["Yes: it is short", "No: it is vague"],
  answer: 1,
  explain: "It is short, but not specific. A good subject line is short and specific (about 4–8 words), not vague like “Hello” or “Request”.",
};

export function SubjectLineDemo() {
  const [subject, setSubject] = useState(SUBJECTS[2]);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const result = judge(subject);
  const ok = result.short && result.purpose;

  return (
    <>
      <DemoFrame
        title="Check a subject line"
        caption="Pick a subject line or type your own. Each one is checked for the two qualities from F2: short and specific (4–8 words), and states the purpose."
        controls={
          <>
            <Chips label="Pick one" options={SUBJECTS.map((value) => ({ value, label: value.length > 26 ? `${value.slice(0, 24)}…` : value }))} value={subject} onChange={(value) => { setSubject(value); setUsed(true); }} />
            <label className="field">
              <span className="field-label">Or type your own</span>
              <input className="ai-textarea en-input" value={subject} onChange={(event) => { setSubject(event.target.value); setUsed(true); }} />
            </label>
            <PredictHint spec={SUBJECT_PREDICT} guess={guess} onGuess={setGuess} revealed={subject === "Request"} />
          </>
        }
        footer={<PromptPanel label="Subject line" code={`Subject: ${subject}\n— ${result.words} words · ${ok ? "short, specific and states the purpose" : result.vague ? "vague" : "needs work"}`} highlights={[]} />}
      >
        <div className="en-inbox" aria-label="Inbox preview">
          <span className="en-inbox-from">You</span>
          <span className={ok ? "en-inbox-subject is-ok" : "en-inbox-subject is-bad"}>{subject || "(no subject)"}</span>
          {result.vague ? <span className="en-badge is-bad">vague</span> : null}
        </div>
        <ul className="en-checks">
          <li className={result.short ? "is-ok" : "is-bad"}>
            <span aria-hidden="true">{result.short ? "✓" : "✗"}</span> Short and specific (4–8 words) · {result.words} {result.words === 1 ? "word" : "words"}
          </li>
          <li className={result.purpose ? "is-ok" : "is-bad"}>
            <span aria-hidden="true">{result.purpose ? "✓" : "✗"}</span> States the purpose
          </li>
        </ul>
        <Verdict ok={used ? ok : null}>{ok ? "The reader knows the purpose before opening the email." : result.vague ? "Vague: it does not say what the email is about." : result.words > 9 ? "Too long: keep it to about 4–8 words." : "Say what you want and about what, e.g. Request for Leave on 20 October."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enemail"
        conceptId="en-em-subject"
        revealed={used}
        items={[
          { kind: "choice", prompt: "A subject line is…", options: ["the short title of an email", "the first line of the body"], answer: 0, explain: "It tells the reader the purpose of the email before they open it." },
          { kind: "choice", prompt: "When may you add Urgent?", options: ["Only when the matter is truly urgent", "Always, to get a quick reply"], answer: 0, explain: "It may add Urgent only when the matter is truly urgent." },
          { kind: "choice", prompt: "Which is vague?", options: ["Hello", "Request for Leave on 20 October"], answer: 0, explain: "Not vague like “Hello” or “Request”." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Email builder (request, enquiry, complaint) */

type Slot = { key: string; label: string; options: { t: string; ok: boolean }[] };
type Build = { model: EmailModel; label: string; slots: Slot[]; checks: { label: string; keys: string[] }[] };

const sincerely = (model: EmailModel) => ({ t: model.signoff.join("\n"), ok: true });
const BUILDS: Record<string, Build> = {
  hr: {
    model: EMAIL_MODELS.hr,
    label: "HR request",
    slots: [
      { key: "subject", label: "Subject", options: [{ t: "Request", ok: false }, { t: "Request for Information about Medical Insurance Benefits", ok: true }, { t: "Hello", ok: false }] },
      { key: "greeting", label: "Greeting", options: [{ t: "Dear Sir/Madam,", ok: true }, { t: "Hey HR,", ok: false }] },
      { key: "intro", label: "Introduction", options: [{ t: "I want some information.", ok: false }, { t: "I am Ananya Rao, a Project Associate in the Product Development team, and I joined the company in July 2026. I am writing to request information about the medical insurance benefits available to employees.", ok: true }] },
      { key: "details", label: "Details", options: [{ t: "I would like to know the coverage provided, the list of hospitals included, and whether dependent family members can be added to the policy.", ok: true }, { t: "Tell me about insurance.", ok: false }] },
      { key: "reason", label: "Reason", options: [{ t: "This information is important because I am planning my family’s healthcare arrangements and need to understand the benefits available to me.", ok: true }, { t: "Just asking.", ok: false }] },
      { key: "closing", label: "Closing", options: [{ t: "Reply soon.", ok: false }, { t: "Thank you for your assistance. I look forward to your response.", ok: true }] },
      { key: "signoff", label: "Sign-off", options: [{ t: "Bye\nAnanya", ok: false }, sincerely(EMAIL_MODELS.hr)] },
    ],
    checks: [
      { label: "A clear subject line stating the purpose of the email", keys: ["subject"] },
      { label: "Brief introduction explaining who you are and why you are writing", keys: ["greeting", "intro"] },
      { label: "Specific details of the information or policy you want to know about", keys: ["details"] },
      { label: "Reason why this information is important for you", keys: ["reason"] },
      { label: "Polite closing thanking the recipient and requesting a response", keys: ["closing", "signoff"] },
    ],
  },
  it: {
    model: EMAIL_MODELS.it,
    label: "IT urgent",
    slots: [
      { key: "subject", label: "Subject", options: [{ t: "Urgent: Project Server Down Before Client Demo", ok: true }, { t: "Problem", ok: false }] },
      { key: "greeting", label: "Greeting", options: [{ t: "Hey IT,", ok: false }, { t: "Dear IT Support Team,", ok: true }] },
      { key: "intro", label: "Introduction", options: [{ t: "I am Sneha Kulkarni, a Software Trainee in the Mobile Apps team.", ok: true }, { t: "It’s Sneha.", ok: false }] },
      { key: "problem", label: "Problem", options: [{ t: "The server is dead.", ok: false }, { t: "Since 9:30 a.m. today, our team’s shared project server has been unreachable, and the page shows a “Connection timed out” error.", ok: true }] },
      { key: "steps", label: "Steps tried", options: [{ t: "I have already restarted my laptop, checked the office Wi-Fi and asked two colleagues to connect, but none of us can access the server.", ok: true }, { t: "We tried everything.", ok: false }] },
      { key: "impact", label: "Impact", options: [{ t: "This issue is seriously affecting our work because our client demo is scheduled for tomorrow at 11 a.m., and all our test builds are stored on this server. At present, five team members are unable to continue testing.", ok: true }, { t: "It is a problem.", ok: false }] },
      { key: "request", label: "Request", options: [{ t: "Fix this fast!", ok: false }, { t: "Kindly treat this as urgent and restore access at the earliest. Please let me know if you need any further details.", ok: true }] },
      { key: "closing", label: "Closing", options: [{ t: "Thank you for your quick support.", ok: true }, { t: "Thanks", ok: false }] },
      { key: "signoff", label: "Sign-off", options: [sincerely(EMAIL_MODELS.it), { t: "Sneha", ok: false }] },
    ],
    checks: [
      { label: "Date, To, From, Subject line", keys: ["subject"] },
      { label: "Greeting and introduction (your role in the company)", keys: ["greeting", "intro"] },
      { label: "Description of the technical problem", keys: ["problem"] },
      { label: "Steps you have already tried to fix it", keys: ["steps"] },
      { label: "Impact of the issue on your work/project", keys: ["impact"] },
      { label: "Request for immediate resolution", keys: ["request"] },
      { label: "Polite closing and formal sign-off", keys: ["closing", "signoff"] },
    ],
  },
  leave: {
    model: EMAIL_MODELS.leave,
    label: "Leave",
    slots: [
      { key: "subject", label: "Subject", options: [{ t: "Leave", ok: false }, { t: "Request for Leave on 20 and 21 October 2026", ok: true }] },
      { key: "greeting", label: "Greeting", options: [{ t: "Dear Mr. Iyer,", ok: true }, { t: "Hi boss,", ok: false }] },
      { key: "intro", label: "Who and when", options: [{ t: "I am Kiran Reddy, Associate Content Developer in your team. I am writing to request leave for two days, on 20 and 21 October 2026,", ok: true }, { t: "I need some days off soon,", ok: false }] },
      { key: "reason", label: "Reason", options: [{ t: "as I need to attend my sister’s wedding in Warangal. The family functions require my presence on both days.", ok: true }, { t: "for personal work.", ok: false }] },
      { key: "work", label: "Work plan", options: [{ t: "I will complete the two pending module reviews by 18 October. My colleague, Divya, has agreed to handle any urgent queries, and I have shared the project files and status with her. I will also be available by phone in case of an emergency.", ok: true }, { t: "Someone can do my work.", ok: false }] },
      { key: "closing", label: "Closing", options: [{ t: "I kindly request you to approve my leave. Thank you for your understanding and support.", ok: true }, { t: "Hope that’s fine.", ok: false }] },
      { key: "signoff", label: "Sign-off", options: [sincerely(EMAIL_MODELS.leave), { t: "Kiran", ok: false }] },
    ],
    checks: [
      { label: "Date, To, From and a clear subject line", keys: ["subject"] },
      { label: "Who you are and the exact leave dates", keys: ["greeting", "intro"] },
      { label: "The reason for leave", keys: ["reason"] },
      { label: "How your pending work will be handled", keys: ["work"] },
      { label: "A polite closing requesting approval", keys: ["closing", "signoff"] },
    ],
  },
  placement: {
    model: EMAIL_MODELS.placement,
    label: "Placement enquiry",
    slots: [
      { key: "subject", label: "Subject", options: [{ t: "Request for Details of the Upcoming Internship Drive", ok: true }, { t: "Internship?", ok: false }] },
      { key: "greeting", label: "Greeting", options: [{ t: "Dear Sir/Madam,", ok: true }, { t: "Hello there,", ok: false }] },
      { key: "intro", label: "Introduction", options: [{ t: "I am a student.", ok: false }, { t: "I am Rohan Das, a first-year B.Tech Computer Science student. I saw the notice about the internship drive planned for November, and I am writing to request more details about it.", ok: true }] },
      { key: "details", label: "Details", options: [{ t: "I would like to know the eligibility criteria, the registration deadline, the documents required, the stages of the selection process and the expected stipend.", ok: true }, { t: "Please tell me more.", ok: false }] },
      { key: "reason", label: "Reason", options: [{ t: "This information is important because I want to prepare my resume and practise for the tests well in advance.", ok: true }, { t: "I am curious.", ok: false }] },
      { key: "closing", label: "Closing", options: [{ t: "Thank you for your time and guidance. I look forward to your reply.", ok: true }, { t: "Reply fast.", ok: false }] },
      { key: "signoff", label: "Sign-off", options: [sincerely(EMAIL_MODELS.placement), { t: "Rohan", ok: false }] },
    ],
    checks: [
      { label: "Date, To, From and a clear subject line", keys: ["subject"] },
      { label: "Your introduction (name, branch and year)", keys: ["greeting", "intro"] },
      { label: "The specific details you need (eligibility, dates, documents, selection process)", keys: ["details"] },
      { label: "Why the information is important to you", keys: ["reason"] },
      { label: "A polite closing", keys: ["closing", "signoff"] },
    ],
  },
  complaint: {
    model: EMAIL_MODELS.complaint,
    label: "Complaint",
    slots: [
      { key: "subject", label: "Subject", options: [{ t: "Complaint", ok: false }, { t: "Repair of Air Conditioner and Projector in Seminar Hall 2", ok: true }] },
      { key: "greeting", label: "Greeting", options: [{ t: "Dear Sir,", ok: true }, { t: "Hey,", ok: false }] },
      { key: "intro", label: "Who you are", options: [{ t: "I am Aditi Sharma, the class representative of B.Tech ECE Section B.", ok: true }, { t: "I am from ECE.", ok: false }] },
      { key: "problem", label: "Problem", options: [{ t: "Nothing works in the hall.", ok: false }, { t: "I am writing to report that the air conditioner and the projector in Seminar Hall 2 have not been working since Monday. The air conditioner makes a loud noise and does not cool the room, and the projector switches off a few minutes after it is turned on.", ok: true }] },
      { key: "impact", label: "Impact", options: [{ t: "Because of these problems, our classes have been uncomfortable, and two faculty members could not show their slides. Our department has also planned a guest lecture in this hall on 14 October.", ok: true }, { t: "It is annoying.", ok: false }] },
      { key: "request", label: "Request with a date", options: [{ t: "Fix it whenever.", ok: false }, { t: "Kindly arrange the repairs before 13 October so that the lecture can take place smoothly.", ok: true }] },
      { key: "closing", label: "Closing", options: [{ t: "Thank you for your prompt attention.", ok: true }, { t: "Thanks", ok: false }] },
      { key: "signoff", label: "Sign-off", options: [sincerely(EMAIL_MODELS.complaint), { t: "Aditi", ok: false }] },
    ],
    checks: [
      { label: "Date, To, From and a subject line", keys: ["subject"] },
      { label: "Who you are", keys: ["greeting", "intro"] },
      { label: "A description of the problem", keys: ["problem"] },
      { label: "The impact on classes or events", keys: ["impact"] },
      { label: "A request for repair by a specific date", keys: ["request"] },
      { label: "A polite closing", keys: ["closing", "signoff"] },
    ],
  },
};

const BUILD_PREDICT: PredictSpec = {
  question: "Which closing fits a formal email?",
  options: ["Reply soon.", "Thank you for your assistance. I look forward to your response."],
  answer: 1,
  explain: "A polite closing thanks the reader and asks for a response.",
};

function EmailBuilder({ start, conceptId }: { start: keyof typeof BUILDS; conceptId: string }) {
  const [type, setType] = useState<string>(start);
  const [slot, setSlot] = useState("intro");
  const [picks, setPicks] = useState<Record<string, number>>(() => {
    const first: Record<string, number> = {};
    for (const [key, build] of Object.entries(BUILDS)) {
      for (const entry of build.slots.filter((item) => item.key === "subject" || item.key === "greeting")) first[`${key}.${entry.key}`] = entry.options.findIndex((option) => option.ok);
    }
    return first;
  });
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const build = BUILDS[type];
  const current = build.slots.find((entry) => entry.key === slot) ?? build.slots[0];
  const pick = (key: string) => {
    const index = picks[`${type}.${key}`];
    const entry = build.slots.find((item) => item.key === key)!;
    return index == null ? null : entry.options[index];
  };
  const okKey = (key: string) => pick(key)?.ok === true;
  const subject = pick("subject");
  const greeting = pick("greeting");
  const signoff = pick("signoff");
  const bodyKeys = build.slots.map((entry) => entry.key).filter((key) => !["subject", "greeting", "closing", "signoff"].includes(key));
  const body = bodyKeys.map((key) => pick(key)?.t ?? `[${build.slots.find((entry) => entry.key === key)!.label.toLowerCase()}]`).join(" ");
  const closing = pick("closing");
  const checklist = build.checks.map((check) => ({ label: check.label, ok: check.keys.every(okKey) }));
  const done = checklist.filter((item) => item.ok).length;
  const states: Partial<Record<PartKey, "ok" | "bad">> = {};
  if (subject) states.subject = subject.ok ? "ok" : "bad";
  if (greeting) states.greeting = greeting.ok ? "ok" : "bad";
  if (signoff) states.signoff = signoff.ok ? "ok" : "bad";
  if (closing) states.closing = closing.ok ? "ok" : "bad";
  const bodyPicked = bodyKeys.filter((key) => pick(key));
  if (bodyPicked.length) states.body = bodyPicked.every(okKey) ? (bodyPicked.length === bodyKeys.length ? "ok" : undefined) : "bad";
  const preview = {
    date: build.model.date,
    to: build.model.to,
    from: build.model.from,
    subject: subject?.t ?? "[pick a subject line]",
    greeting: greeting?.t ?? "[greeting]",
    body,
    closing: closing?.t ?? "[closing]",
    signoff: (signoff?.t ?? "[sign-off]").split("\n"),
  };
  const text = [`Date: ${preview.date}`, `To: ${preview.to}`, `From: ${preview.from}`, `Subject: ${preview.subject}`, "", preview.greeting, "", `${preview.body} ${preview.closing}`, "", ...preview.signoff].join("\n");

  return (
    <>
      <DemoFrame
        title="Build the email"
        caption="Pick an email type, then fill each part from the chips. The email updates live, and the checklist ticks the points the question asks for."
        controls={
          <>
            <Chips label="Email type" options={Object.entries(BUILDS).map(([value, entry]) => ({ value, label: entry.label }))} value={type} onChange={(value) => { setType(value); setSlot("intro"); }} />
            <Chips label="Part" options={build.slots.map((entry) => ({ value: entry.key, label: pick(entry.key) ? `${entry.label} ${pick(entry.key)!.ok ? "✓" : "✕"}` : entry.label }))} value={current.key} onChange={setSlot} />
            <div className="field">
              <span className="field-label">{current.label}: choose</span>
              <div className="en-options" role="group" aria-label={current.label}>
                {current.options.map((option, index) => {
                  const on = picks[`${type}.${current.key}`] === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      aria-pressed={on}
                      className={on ? (option.ok ? "is-ok" : "is-bad") : undefined}
                      onClick={() => {
                        setPicks({ ...picks, [`${type}.${current.key}`]: index });
                        setUsed(true);
                        const next = build.slots.findIndex((entry) => entry.key === current.key) + 1;
                        if (option.ok && next < build.slots.length && !pick(build.slots[next].key)) setSlot(build.slots[next].key);
                      }}
                    >
                      {option.t.replace(/\n/g, " / ")}
                    </button>
                  );
                })}
              </div>
            </div>
            <PredictHint spec={BUILD_PREDICT} guess={guess} onGuess={setGuess} revealed={picks["hr.closing"] != null} />
          </>
        }
        footer={<PromptPanel label={`Email · ${countWords(text)} words (about 150)`} code={text} highlights={[]} />}
      >
        <MailWindow model={preview} states={states} placeholder={{ subject: !subject, greeting: !greeting, closing: !closing, signoff: !signoff }} />
        <div className="en-check-box">
          <p className="field-label">{`The question asks for · ${done} of ${checklist.length}`}</p>
          <Checklist items={checklist} />
        </div>
        <Verdict ok={done === checklist.length ? true : null}>{done === checklist.length ? "Every point the question asks for is there." : "Pick the formal, specific option for each part."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enemail"
        conceptId={conceptId}
        revealed={used}
        items={
          conceptId === "en-em-complaint"
            ? [
                { kind: "choice", prompt: "A complaint email should be…", options: ["firm but polite", "angry", "vague"], answer: 0, explain: "A complaint email reports a problem firmly but politely and asks for a clear action." },
                { kind: "choice", prompt: "Which detail is needed?", options: ["Since when the problem has existed", "Your favourite subject"], answer: 0, explain: "Exact details: what, where, since when." },
                { kind: "choice", prompt: "Which request is better?", options: ["Kindly arrange the repairs before 13 October.", "Fix it whenever."], answer: 0, explain: "Request repair by a specific date." },
              ]
            : [
                { kind: "choice", prompt: "A request email needs…", options: ["a reason why the information is important", "no introduction"], answer: 0, explain: "Introduction, specific questions, a reason and a polite closing." },
                { kind: "choice", prompt: "In the A1 marks, “relevant details and reason” carries…", options: ["2 marks", "1 mark"], answer: 0, explain: "Subject and format (1), introduction and purpose (1), relevant details and reason (2), polite closing, grammar and mechanics (1)." },
                { kind: "choice", prompt: "An enquiry email should let the reader…", options: ["know exactly what you need after one reading", "guess what you need"], answer: 0, explain: "The reader should know exactly what you need after one reading." },
              ]
        }
      />
    </>
  );
}

export function RequestEmailDemo() {
  return <EmailBuilder start="hr" conceptId="en-em-request" />;
}

export function ComplaintEmailDemo() {
  return <EmailBuilder start="complaint" conceptId="en-em-complaint" />;
}

/* ----------------------------------------------------------------- 4. Tone check (urgent IT email) */

const TONE: { informal: string; formal: string }[] = [
  { informal: "Hey IT,", formal: "Dear IT Support Team," },
  { informal: "I’m Sneha from Mobile Apps.", formal: "I am Sneha Kulkarni, a Software Trainee in the Mobile Apps team." },
  { informal: "The server is dead since morning.", formal: "Since 9:30 a.m. today, our team’s shared project server has been unreachable, and the page shows a “Connection timed out” error." },
  { informal: "We tried everything.", formal: "I have already restarted my laptop, checked the office Wi-Fi and asked two colleagues to connect, but none of us can access the server." },
  { informal: "Our demo is tomorrow!!", formal: "This issue is seriously affecting our work because our client demo is scheduled for tomorrow at 11 a.m., and all our test builds are stored on this server." },
  { informal: "Fix this fast.", formal: "Kindly treat this as urgent and restore access at the earliest." },
  { informal: "Thanks", formal: "Thank you for your quick support." },
  { informal: "Sneha", formal: "Yours sincerely, Sneha Kulkarni, Software Trainee" },
];

const TONE_PREDICT: PredictSpec = {
  question: "Can an urgent email say “Fix this fast.”?",
  options: ["Yes, it is urgent", "No: it must stay polite and formal"],
  answer: 1,
  explain: "An urgent support email must explain the problem clearly while staying polite and formal.",
};

export function ToneDemo() {
  const [formal, setFormal] = useState<Record<number, boolean>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const count = TONE.filter((_, index) => formal[index]).length;
  const text = TONE.map((line, index) => (formal[index] ? line.formal : line.informal)).join(" ");

  return (
    <>
      <DemoFrame
        title="Make the urgent email formal"
        caption="A rushed draft to the IT Helpdesk. Tap each informal phrase to swap it for the formal wording from the A2 model email. Tap again to compare."
        controls={
          <>
            <Readout>{`Formal: ${count} of ${TONE.length} phrases`}</Readout>
            <span className="en-meter-bar en-tone-bar" role="meter" aria-valuemin={0} aria-valuemax={TONE.length} aria-valuenow={count} aria-label="Formal tone">
              <span className="en-meter-fill" style={{ width: `${(count / TONE.length) * 100}%`, top: 2, height: 4, background: count === TONE.length ? "var(--good)" : "var(--ink-2)" }} />
            </span>
            <div className="en-row">
              <button type="button" className="button button-small ai-run" onClick={() => setFormal(Object.fromEntries(TONE.map((_, index) => [index, true])))}>
                Make all formal
              </button>
              <button type="button" className="button button-small ai-run" onClick={() => setFormal({})}>
                Back to the draft
              </button>
            </div>
            <PredictHint spec={TONE_PREDICT} guess={guess} onGuess={setGuess} revealed={formal[5] === true} />
          </>
        }
        footer={<PromptPanel label={count === TONE.length ? "Formal email (A2 model wording)" : "Draft"} code={text} highlights={TONE.filter((_, index) => formal[index]).map((line) => line.formal)} />}
      >
        <p className="en-para en-prose">
          {TONE.map((line, index) => (
            <span key={index}>
              <span
                role="button"
                tabIndex={0}
                className={formal[index] ? "en-tone is-ok" : "en-tone is-bad"}
                onClick={() => setFormal({ ...formal, [index]: !formal[index] })}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setFormal({ ...formal, [index]: !formal[index] });
                  }
                }}
              >
                <small className="en-sent-tag">{formal[index] ? "formal" : "informal"}</small>
                {formal[index] ? line.formal : line.informal}
              </span>{" "}
            </span>
          ))}
        </p>
        <Verdict ok={count === TONE.length ? true : null}>{count === TONE.length ? "Urgent, clear and still polite: this is the A2 model wording." : "Informal phrases are marked. Tap one to make it formal."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enemail"
        conceptId="en-em-urgent"
        revealed={count > 0}
        items={[
          { kind: "choice", prompt: "The urgent subject line should include…", options: ["the word Urgent and the problem", "only the word Help"], answer: 0, explain: "Write a Subject that includes the word Urgent and the problem." },
          { kind: "choice", prompt: "Why list the steps you already tried?", options: ["So the helpdesk does not repeat them", "To make it longer"], answer: 0, explain: "List the steps you already tried, so the helpdesk does not repeat them." },
          { kind: "choice", prompt: "Which part shows the impact?", options: ["Our client demo is scheduled for tomorrow at 11 a.m.", "Dear IT Support Team,"], answer: 0, explain: "Explain the impact (the client demo, team members blocked)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Word counter (leave email) */

function emailChecks(text: string) {
  const subjectLine = text.match(/^Subject:\s*(.+)$/im)?.[1] ?? "";
  const subjectWords = countWords(subjectLine);
  return [
    { label: "Date, To, From", ok: /^Date:/im.test(text) && /^To:/im.test(text) && /^From:/im.test(text) },
    { label: "Subject line (about 4–8 words)", ok: subjectWords >= 4 && subjectWords <= 9 },
    { label: "Greeting (Dear …)", ok: /^Dear\b/im.test(text) },
    { label: "Exact dates and a reason", ok: /\b\d{1,2}(?: and \d{1,2})? (January|February|March|April|May|June|July|August|September|October|November|December)\b/.test(text) && /\b(because|as I need|reason)\b/i.test(text) },
    { label: "Thank-you line", ok: /\bthank you\b/i.test(text) },
    { label: "Yours sincerely, name, designation", ok: /Yours sincerely,\s*\n\s*\S+.*\n\s*\S+/i.test(text) },
  ];
}

export function EmailCounterDemo() {
  const [text, setText] = useState(emailText(EMAIL_MODELS.leave));
  const count = countWords(text);
  const list = emailChecks(text);

  return (
    <>
      <DemoFrame
        title="About 150 words"
        caption="The A3 leave email is loaded. Edit it and watch the live word count (every line counts, as in the model answers). The meter turns green between 140 and 160 words."
        controls={
          <>
            <WordMeter count={count} min={140} max={160} label="Words (about 150)" />
            <Checklist items={list} />
            <div className="en-row">
              <button type="button" className="button button-small ai-run" onClick={() => setText(emailText(EMAIL_MODELS.leave))}>
                Load the model
              </button>
              <button type="button" className="button button-small ai-run" onClick={() => setText(text.replace(/ My colleague[^.]*\. I have also updated[^.]*\./, ""))}>
                Cut the work plan
              </button>
            </div>
          </>
        }
        footer={<PromptPanel label="Leave email: marks" code={`Format and subject (1), clear purpose and dates (1), reason and work plan (2), polite request, grammar and mechanics (1).\n— ${count} words · model: (Word count: 150)`} highlights={["(2)"]} />}
      >
        <label className="en-editor">
          <span className="field-label">Your email</span>
          <textarea className="ai-textarea en-textarea" rows={14} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
      </DemoFrame>
      <PracticeDock
        topicId="enemail"
        conceptId="en-em-leave"
        revealed={text !== emailText(EMAIL_MODELS.leave)}
        items={[
          { kind: "choice", prompt: "A leave email must show responsibility by…", options: ["explaining how work will be managed", "using the word Urgent"], answer: 0, explain: "It must give the dates and reason clearly and show responsibility by explaining how work will be managed." },
          { kind: "choice", prompt: "Which subject line fits the A3 email?", options: ["Request for Leave on 20 and 21 October 2026", "Leave"], answer: 0, explain: "Write a Subject with the leave dates." },
          { kind: "choice", prompt: "“Reason and work plan” carries…", options: ["2 marks", "1 mark"], answer: 0, explain: "Format and subject (1), clear purpose and dates (1), reason and work plan (2), polite request, grammar and mechanics (1)." },
        ]}
      />
    </>
  );
}
