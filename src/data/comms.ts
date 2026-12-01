import type { Topic } from "../types";
import { paperQuestion } from "./paper";

const attendance = `Whether attendance in college should be compulsory is a question that divides students and teachers alike. In my opinion, a minimum attendance requirement is justified, although it should be applied with flexibility.

Regular attendance ensures that students engage with the syllabus as it unfolds rather than cramming before examinations. Laboratory sessions, group discussions and project reviews cannot be replaced by notes, because they develop practical and interpersonal skills. Moreover, a classroom creates discipline and a routine that many first-year students have not yet developed on their own. Institutions that enforce attendance generally report better completion rates and fewer last-minute failures.

However, rigid rules can be counterproductive. Students who fall ill, represent the college in competitions or take up internships should not be penalised, and a lecture that merely repeats the textbook does not deserve mandatory presence. Teachers therefore share the responsibility of making classes worth attending.

On balance, I agree that attendance should be compulsory, provided that the requirement is reasonable, exemptions are transparent and the quality of teaching justifies the rule.
(≈175 words)`;

const social = `Social media is often blamed for making people lonely, yet the same platforms have connected humanity on a scale never seen before. Whether they bring people closer depends largely on how they are used.

On the positive side, social networks allow families separated by migration to share daily life through messages, photographs and video calls. Communities of interest — from coding groups to support circles for rare illnesses — form across borders within hours. During emergencies such as floods, these platforms coordinate relief faster than any official channel. For shy students, online discussion can be a first step towards confident participation.

Critics point out that endless scrolling replaces face-to-face conversation, that curated feeds breed comparison and anxiety, and that online arguments can harden into hostility. These harms are real, but they arise from excessive or careless use rather than from the technology itself.

In my view, social media is a bridge, not a wall. Used with purpose and limits, it strengthens existing relationships and creates new ones that distance would otherwise make impossible.
(≈175 words)`;

export const commsQuestions = [
  paperQuestion({
    id: "ce-q1", topicId: "usage", conceptId: "ce-connectors", code: "Q1", level: "L2", marks: 3,
    subtopic: "Connectors",
    statement: "Rewrite each pair as one sentence using the more appropriate connector.\n(i) It was raining heavily. The match continued. (although / because)\n(ii) She practised every day. She won the competition. (therefore / however)\n(iii) The instructions were unclear. Nobody asked for help. (even though / since)",
    keywords: ["although", "therefore"],
    answer: [{ kind: "bullets", items: ["Although it was raining heavily, the match continued.", "She practised every day; therefore, she won the competition.", "Even though the instructions were unclear, nobody asked for help."] }],
  }),
  paperQuestion({
    id: "ce-q2", topicId: "usage", conceptId: "ce-agreement", code: "Q2", level: "L2", marks: 3,
    subtopic: "Agreement",
    statement: "Correct each sentence.\n(i) Each of the students have submitted the assignment.\n(ii) The manager, along with his assistants, are attending the meeting.\n(iii) Neither the teacher nor the students was informed about the change.",
    keywords: ["each", "neither"],
    answer: [{ kind: "bullets", items: ["Each of the students has submitted the assignment.", "The manager, along with his assistants, is attending the meeting.", "Neither the teacher nor the students were informed about the change."] }],
  }),
  paperQuestion({
    id: "ce-q3", topicId: "usage", conceptId: "ce-agreement", code: "Q3", level: "L3", marks: 3,
    subtopic: "Agreement",
    statement: "Correct each sentence and state the rule.\n(i) Not only the players but also the captain were late for practice.\n(ii) The number of applicants for the scholarship have increased this year.\n(iii) If I was you, I would apologise to the coordinator.",
    keywords: ["nearer subject", "subjunctive"],
    answer: [{ kind: "bullets", items: ["…but also the captain was late… The verb agrees with the nearer subject.", "The number of applicants … has increased… The number of is singular.", "If I were you, I would apologise… A hypothetical condition takes were."] }],
  }),
  paperQuestion({
    id: "ce-q4", topicId: "usage", conceptId: "ce-connectors", code: "Q4", level: "L3", marks: 3,
    subtopic: "Connector errors",
    statement: "Rewrite correctly.\n(i) Although the road was blocked, but the ambulance reached the hospital on time.\n(ii) The printer was jammed, however, the report was submitted before the deadline.\n(iii) Because the power failed, therefore the laboratory was closed for the day.",
    keywords: ["although", "however"],
    answer: [{ kind: "bullets", items: ["Although the road was blocked, the ambulance reached the hospital on time.", "The printer was jammed; however, the report was submitted before the deadline.", "Because the power failed, the laboratory was closed for the day."] }],
  }),
  paperQuestion({
    id: "ce-q5", topicId: "composition", conceptId: "ce-order", code: "Q5", level: "L3", marks: 3,
    subtopic: "Rearrangement",
    statement: "Rearrange each set into one sentence.\n(i) the committee approved / that reduced the cost / but it asked / the design / for a safety review\n(ii) its opening hours / the library extended / the students requested / because / longer study time",
    keywords: ["rearrangement"],
    answer: [{ kind: "bullets", items: ["The committee approved the design that reduced the cost, but it asked for a safety review.", "The library extended its opening hours because the students requested longer study time."] }],
  }),
  paperQuestion({
    id: "ce-q6", topicId: "composition", conceptId: "ce-paragraph", code: "Q6", level: "L3", marks: 3,
    subtopic: "Paragraph order",
    statement: "Arrange P–S into a paragraph.\nP: As a result, the canteen introduced a token system for lunch.\nQ: Students complained that the lunch queue was far too long.\nR: The mess committee observed the counter during peak hours.\nS: It found that payment at the counter caused most of the delay.",
    keywords: ["Q-R-S-P"],
    answer: [{ kind: "text", text: "Sequence: Q – R – S – P. Students complained that the lunch queue was far too long. The mess committee observed the counter during peak hours. It found that payment at the counter caused most of the delay. As a result, the canteen introduced a token system for lunch." }],
  }),
  paperQuestion({
    id: "ce-q7", topicId: "composition", conceptId: "ce-paragraph", code: "Q7", level: "L3", marks: 3,
    subtopic: "Paragraph order",
    statement: "Arrange A–E.\nA: The hostel warden noticed that the electricity bill had risen sharply.\nB: Therefore, the warden proposed installing motion-sensor lights in the corridors.\nC: A quick survey showed that corridor lights were left on throughout the day.\nD: The management approved a trial on two floors.\nE: Within a month, consumption on those floors fell by fifteen per cent.",
    keywords: ["A-C-B-D-E"],
    answer: [{ kind: "text", text: "Sequence: A – C – B – D – E. The hostel warden noticed that the electricity bill had risen sharply. A quick survey showed that corridor lights were left on throughout the day. Therefore, the warden proposed installing motion-sensor lights in the corridors. The management approved a trial on two floors. Within a month, consumption on those floors fell by fifteen per cent." }],
  }),
  paperQuestion({
    id: "ce-q8", topicId: "prompts", conceptId: "ce-prompt-types", code: "Q8", level: "L2", marks: 3,
    subtopic: "Prompt types",
    statement: "Identify the type of each prompt.\n(i) You are a tour guide in Jaipur. Explain the history of Hawa Mahal to a group of visitors.\n(ii) Why do you think students procrastinate? What evidence supports your view? How might a critic respond to it?\n(iii) Imagine the campus Wi-Fi fails on the morning of an online examination. Describe how you would manage the situation.",
    keywords: ["role", "Socratic", "scenario"],
    answer: [{ kind: "bullets", items: ["(i) Role-based — it assigns an identity.", "(ii) Socratic — a chain of probing questions.", "(iii) Scenario — a hypothetical situation and a response."] }],
  }),
  paperQuestion({
    id: "ce-q9", topicId: "prompts", conceptId: "ce-dialogue", code: "Q9", level: "L3", marks: 3,
    subtopic: "Group discussion",
    statement: "Correct each utterance.\n(i) I am totally agree with Priya on this point.\n(ii) May I add on Rahul's point about the budget?\n(iii) Could you elaborate that before we move on?",
    keywords: ["agree", "build on"],
    answer: [{ kind: "bullets", items: ["I totally agree with Priya on this point.", "May I build on Rahul's point about the budget? (or add to)", "Could you elaborate on that before we move on?"] }],
  }),
  paperQuestion({
    id: "ce-q10", topicId: "usage", conceptId: "ce-tags", code: "Q10", level: "L2", marks: 3,
    subtopic: "Question tags",
    statement: "Add the correct question tag.\n(i) You have submitted the form, ?\n(ii) Let's begin the discussion, ?\n(iii) Nobody was hurt in the incident, ?",
    keywords: ["haven't you", "shall we"],
    answer: [{ kind: "bullets", items: ["haven't you?", "shall we?", "were they?"] }],
  }),
  paperQuestion({
    id: "ce-q11", topicId: "usage", conceptId: "ce-clauses", code: "Q11", level: "L2", marks: 3,
    subtopic: "Clauses and phrases",
    statement: "Distinguish a phrase and a clause, and an independent and a dependent clause. Give one example of each.",
    keywords: ["phrase", "clause"],
    answer: [{ kind: "text", text: "A phrase has no subject–verb combination: before the meeting. A clause has a subject and a finite verb. Independent: The meeting started on time. Dependent: because the projector failed. Combined: Although the projector failed, the meeting started on time." }],
  }),
  paperQuestion({
    id: "ce-q12", topicId: "composition", conceptId: "ce-essay", code: "Q12", level: "L3", marks: 5,
    subtopic: "Essay",
    statement: "Write a formal essay of about 180 words: “Attendance in college should be compulsory. Do you agree or disagree?”",
    keywords: ["attendance", "essay"],
    answer: [{ kind: "text", text: attendance }],
  }),
  paperQuestion({
    id: "ce-q13", topicId: "composition", conceptId: "ce-essay", code: "Q13", level: "L3", marks: 5,
    subtopic: "Essay",
    statement: "Write an essay of about 180 words: “Social media brings people closer rather than isolating them.” Present both sides and state your position.",
    keywords: ["social media"],
    answer: [{ kind: "text", text: social }],
  }),
  paperQuestion({
    id: "ce-q14", topicId: "prompts", conceptId: "ce-dialogue", code: "Q14", level: "L3", marks: 5,
    subtopic: "Dialogue",
    statement: "Write a formal dialogue between a club coordinator and a new student planning a department technical fest. Each character contributes five exchanges. Use question forms and question tags.",
    keywords: ["dialogue", "fest"],
    answer: [{ kind: "text", text: "Coordinator: Good afternoon, Kavya. You have gone through the fest proposal I mailed, haven't you?\nStudent: Good afternoon, sir. Yes, I have. I found the event list clear, but I have a few questions about the timeline.\nCoordinator: Certainly. Which part of the timeline concerns you the most?\nStudent: The hackathon and the paper presentation are scheduled on the same morning. Won't that split the participants?\nCoordinator: That is a fair point. Could you check how many students have registered for both events?\nStudent: I will pull the registration data tonight and share a summary by tomorrow morning.\nCoordinator: Thank you. The sponsorship letters have been sent to the three companies, haven't they?\nStudent: Two have been sent. The third is waiting for the Head of Department's signature, which I will collect today.\nCoordinator: Good. Would you be willing to lead the volunteer team for the registration desk?\nStudent: I would be glad to, sir. Shall I prepare a duty roster and circulate it to the volunteers this week?\nCoordinator: Please do, and copy me on the mail so that I can confirm the final schedule.\nStudent: Understood, sir. I will send it by Friday." }],
  }),
  paperQuestion({
    id: "ce-q15", topicId: "prompts", conceptId: "ce-prompt-types", code: "Q15", level: "L3", marks: 5,
    subtopic: "Continuous prompt",
    statement: "Design a continuous prompt of about 150–170 words on “Water conservation in Indian cities.”",
    keywords: ["water conservation", "prompt"],
    answer: [{ kind: "text", text: "Act as an urban-planning researcher and prepare a well-organised analytical response on water conservation in Indian cities. Begin with a short introduction that explains why urban water stress is increasing, referring to population growth, falling groundwater levels and uneven monsoon rainfall. Next, describe three proven conservation methods — rainwater harvesting, treatment and reuse of grey water, and leak detection in municipal supply networks — giving one example city for each. Then analyse the main obstacles to adoption, such as cost, lack of enforcement, public awareness and coordination between agencies. Compare a city that has succeeded with one that has struggled, and identify the policy differences that explain the gap. Present the discussion under clear headings with logical connectors and a neutral academic tone. Conclude with three practical, low-cost recommendations that a municipal corporation could implement within one year. After drafting, review the response for factual accuracy, remove repetition, ensure every claim has a reason or example, and tighten the language to about 400 words.\n(≈165 words)" }],
  }),
  paperQuestion({
    id: "ce-q16", topicId: "prompts", conceptId: "ce-prompt-types", code: "Q16", level: "L3", marks: 5,
    subtopic: "Rewriting a prompt",
    statement: "Rewrite the prompt “Write about climate change.” in about 180–200 words so that the context, purpose, instructions and output are specific.",
    keywords: ["climate change", "prompt"],
    answer: [{ kind: "text", text: "Write a formal, well-structured article of approximately 300 words for a college science magazine on the topic \"How Climate Change Is Affecting Everyday Life in India.\" The audience is undergraduate students with a general science background, so explain technical terms briefly when they first appear. Begin with an engaging introduction that defines climate change in one or two sentences and states why it matters to young readers. In the body, discuss three concrete impacts with recent Indian examples: changing monsoon patterns and their effect on agriculture, rising heat-wave frequency in cities, and the threat to coastal regions from sea-level rise. For each impact, include one supporting statistic or reported event and explain its effect on ordinary people. Then present two actions individuals can take and one policy measure governments have adopted, showing how they are connected. Conclude with a balanced paragraph that avoids both alarmism and false comfort and ends with a call to informed action. Use sub-headings for the three impacts, an objective and academic tone, appropriate connectors and correct grammar. Before submitting, check that the examples are accurate, the paragraphs flow logically and the length is within the limit.\n(≈195 words)" }],
  }),
];

export const commsQuestionById = Object.fromEntries(commsQuestions.map((question) => [question.id, question]));

export const commsTopics: Topic[] = [
  {
    id: "usage",
    title: "Grammar and connectors",
    summary: "The wrong line, then the corrected line, with the changed word marked.",
    counts: { total: 6, foundational: 4, applied: 2, important: 0 },
    concepts: [
      {
        id: "ce-connectors",
        title: "Connectors",
        summary: "One contrast needs one connector. A result needs a semicolon before therefore.",
        demo: "ce-connectors",
        definition: { term: "Connector", text: "A connector shows how two ideas are related. Although and even though mark a contrast: the second idea happens despite the first. Therefore marks a result, and it needs a semicolon before it when it joins two sentences. Use only one connector for one relationship. Although already means contrast, so but is extra. Because already means cause, so therefore is extra." },
        memory: ["One contrast uses one connector. Do not pair although with but.", "A result uses therefore, with a semicolon before it.", "Because already states the cause, so do not add therefore."],
        questionIds: ["ce-q1", "ce-q4"],
        searchTerms: ["although", "therefore", "however"],
      },
      {
        id: "ce-agreement",
        title: "Subject–verb agreement",
        summary: "Each is singular. Along with does not add a subject. Neither…nor follows the nearer subject.",
        demo: "ce-agreement",
        definition: { term: "Agreement", text: "The verb matches the real subject, not the nearest noun that happens to look plural. Each is singular even when a plural noun follows of. With along with, the first subject decides. With neither…nor and not only…but also, the nearer subject decides. The number of is singular. A hypothetical if takes were, not was." },
        memory: ["Each is singular. The noun after of does not control the verb.", "Along with does not add a second subject.", "Neither…nor and not only…but also follow the nearer subject.", "The number of is singular. An unreal if takes were."],
        questionIds: ["ce-q2", "ce-q3"],
        searchTerms: ["each", "were", "has"],
      },
      {
        id: "ce-tags",
        title: "Question tags",
        summary: "A positive statement takes a negative tag, except when the statement is already negative in meaning.",
        demo: "ce-tags",
        definition: { term: "Question tag", text: "A tag is a short question that asks the listener to confirm. A positive statement takes a negative tag, using the same auxiliary. Let's is the exception that always takes shall we. Nobody is already negative in meaning, so its tag is positive, and nobody is referred to by they." },
        memory: ["A positive statement takes a negative tag with the same auxiliary.", "Let's always takes shall we.", "Nobody is negative in meaning, so the tag is positive and uses they."],
        questionIds: ["ce-q10"],
        searchTerms: ["question tag", "shall we"],
      },
      {
        id: "ce-clauses",
        title: "Phrase and clause",
        summary: "A clause has a subject and a finite verb. A dependent clause cannot stand alone.",
        demo: "ce-clauses",
        definition: { term: "Clause", text: "A phrase is a group of words with no subject and finite verb, so it cannot be a sentence. A clause has both. An independent clause can stand alone. A dependent clause also has a subject and verb, but it begins with a subordinator such as although or because, so it needs an independent clause beside it." },
        memory: ["A phrase has no subject–verb combination.", "An independent clause can stand alone.", "A dependent clause begins with a subordinator and cannot stand alone."],
        questionIds: ["ce-q11"],
        searchTerms: ["phrase", "dependent clause"],
      },
    ],
    revision: [
      { label: "Although", text: "One contrast, one connector. Semicolon before therefore.", conceptId: "ce-connectors" },
      { label: "Has", text: "Each has. The number of has. If I were you.", conceptId: "ce-agreement" },
      { label: "Tag", text: "haven't you? shall we? were they?", conceptId: "ce-tags" },
    ],
    quickCheck: [{ id: "ce-c1", prompt: "Each of the students ___ submitted the assignment.", options: ["have", "has", "were", "are"], answer: 1, explanation: "Each is singular. The plural after of does not control the verb." }],
  },
  {
    id: "composition",
    title: "Writing and order",
    summary: "Put the groups in order, then the sentences, then read the paper’s essay.",
    counts: { total: 5, foundational: 0, applied: 5, important: 0 },
    concepts: [
      {
        id: "ce-order",
        title: "Sentence order",
        summary: "Use every group once. The relative clause sits next to the noun it describes.",
        demo: "ce-order",
        definition: { term: "Rearrangement", text: "Every group is used once. A relative clause sits next to the noun it describes, so that reduced the cost belongs with the design. But joins two independent clauses and takes a comma. Because, when it follows the main clause, does not take a comma." },
        memory: ["Put the relative clause next to the noun it describes.", "But joins two independent clauses, so a comma comes before it.", "No comma before because when the reason follows the main clause."],
        questionIds: ["ce-q5"],
        searchTerms: ["rearrangement", "because"],
      },
      {
        id: "ce-paragraph",
        title: "Paragraph order",
        summary: "A complaint, then the finding, then the result. Or a bill, a cause, a proposal, a trial, an outcome.",
        demo: "ce-paragraph",
        definition: { term: "Paragraph order", text: "A paragraph moves from a problem to what was found, then to what was done about it. The canteen passage starts with the complaint, then the observation, then the cause, then the result. The hostel passage starts with the bill, then the cause, then the proposal, the trial, and the outcome." },
        memory: ["Start from the problem, then the finding, then the action.", "A result word such as therefore or as a result cannot come before its cause.", "The last sentence is the outcome, not the reason."],
        questionIds: ["ce-q6", "ce-q7"],
        searchTerms: ["paragraph", "hostel", "canteen"],
      },
      {
        id: "ce-essay",
        title: "The paper’s essays",
        summary: "The model on the card is the paper’s essay. It is the worked answer.",
        demo: "ce-essay",
        definition: { term: "Essay shape", text: "The paper’s model states a position, gives the reasons, names the limit of that claim, and returns to the position. It is about 175 words. The worked essay on the question card is the model. It is not a new essay." },
        memory: ["Open with the position, not with a list of facts.", "Give the reasons, then the limit of the claim.", "Close by returning to the same position."],
        questionIds: ["ce-q12", "ce-q13"],
        searchTerms: ["attendance", "social media"],
      },
    ],
    revision: [
      { label: "Order", text: "Canteen: Q–R–S–P. Hostel: A–C–B–D–E.", conceptId: "ce-paragraph" },
      { label: "Essay", text: "Position, reasons, the limit, the position again.", conceptId: "ce-essay" },
    ],
    quickCheck: [{ id: "ce-c2", prompt: "The hostel paragraph begins with", options: ["The survey", "The bill", "The trial", "The fifteen per cent"], answer: 1, explanation: "A is the bill. The survey is C, and it comes second." }],
  },
  {
    id: "prompts",
    title: "Prompts and dialogue",
    summary: "Name the prompt, then see what a specific prompt asks for.",
    counts: { total: 5, foundational: 1, applied: 4, important: 0 },
    concepts: [
      {
        id: "ce-prompt-types",
        title: "Prompt types",
        summary: "A role, a chain of questions, or a situation. A rewritten prompt names the reader, the length and the parts.",
        demo: "ce-prompt-types",
        definition: { term: "Prompt", text: "A prompt tells a model who it is, what to do, and what the answer should look like. A role-based prompt assigns an identity. A Socratic prompt is a chain of questions that asks for reasons and a critic. A scenario sets a situation and asks for an action. A rewritten prompt names the reader, the parts, and the length, instead of a bare topic." },
        memory: ["A role assigns an identity that shapes the tone.", "A Socratic prompt is a chain of probing questions.", "A scenario asks how someone would act in a situation.", "A strong rewrite names the audience, the parts, and the length."],
        questionIds: ["ce-q8", "ce-q15", "ce-q16"],
        searchTerms: ["Socratic", "scenario", "prompt"],
      },
      {
        id: "ce-dialogue",
        title: "Spoken lines",
        summary: "Agree is not used with am. Elaborate takes on. A dialogue of five exchanges each stays formal.",
        demo: "ce-dialogue",
        definition: { term: "Discussion line", text: "In a discussion, agree is a main verb, so it does not follow am. Add needs to, or the verb is build on. Elaborate needs the preposition on. A formal dialogue gives each speaker the same number of turns and uses question forms and tags." },
        memory: ["Agree does not follow am, because it is a main verb.", "Build on a point, or add to it.", "Elaborate takes the preposition on."],
        questionIds: ["ce-q9", "ce-q14"],
        searchTerms: ["dialogue", "elaborate"],
      },
    ],
    revision: [
      { label: "Three types", text: "Role, Socratic, scenario.", conceptId: "ce-prompt-types" },
      { label: "Line", text: "I totally agree. Build on. Elaborate on.", conceptId: "ce-dialogue" },
    ],
    quickCheck: [{ id: "ce-c3", prompt: "“Imagine the campus Wi-Fi fails…” is", options: ["Role-based", "Socratic", "A scenario", "A question tag"], answer: 2, explanation: "It sets a situation and asks how you would act." }],
  },
];

for (const topic of commsTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = commsQuestionById[id];
      if (!question || question.conceptId !== concept.id) throw new Error(id);
      seen.add(id);
    }
  }
  for (const question of commsQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(question.id);
  }
}
