import type { AnswerPart, Question } from "../types";

/** The passages, paragraph by paragraph, exactly as in the question bank. */
export const PASSAGES = {
  volunteering: [
    "Volunteering is no longer seen only as charity work. Many universities now encourage students to spend a few hours each month helping local schools, hospitals or environmental groups. Students who teach basic computer skills to schoolchildren, for example, learn to explain ideas patiently and clearly. Those who help organise blood donation camps develop planning and teamwork skills. Employers value these experiences because they show initiative and responsibility. Volunteering also gives students a sense of purpose and a break from the pressure of exams. However, students should choose activities that fit their timetable, so that their studies are not affected. When it is planned sensibly, volunteering benefits both the community and the volunteer.",
  ],
  food: [
    "At Riverdale University, the student council noticed that many students bought packaged meals between classes, while unsold food from the campus cafeteria was often discarded at the end of the day. The council formed a team with cafeteria staff, student volunteers, and the university’s facilities office to reduce food waste.",
    "The team first recorded how much food was thrown away each day and asked students why they did not choose the meals available on campus. The feedback showed that students wanted smaller portions, clearer information about ingredients, and more affordable options. In response, the cafeteria introduced half portions, displayed ingredient labels, and offered a discounted meal during the final hour of service.",
    "The team also set up a system for redistributing untouched surplus food. Food that met safety standards was packed and given to a nearby community centre, which arranged collection each evening. To avoid confusion, the cafeteria manager created a daily checklist for packing, labelling, and handing over the food. Students were not allowed to handle or distribute food without staff supervision.",
    "After three months, the amount of food discarded by the cafeteria had fallen. However, the team found that some students still bought packaged meals because they had limited time between classes. The university is now considering adding a collection point near the library and adjusting service hours on days when students have longer breaks. The council plans to continue recording food waste and gathering student feedback before making further changes.",
  ],
  repair: [
    "In many towns, people throw away electrical items, clothes and furniture as soon as they stop working properly. Some of these items could be used for many more years if a small part were fixed. Discarded goods fill landfills, and making new products uses energy, water and raw materials.",
    "One response is the “repair café”: a free community event where volunteers help visitors fix broken items. Visitors bring a lamp, a torn bag or a radio, and a volunteer with the right skills repairs it together with them. The visitor watches each step, so the next time they may be able to fix a similar problem on their own. Repair cafés also bring neighbours together, and many people stay for tea and conversation while they wait.",
    "However, a repair café needs more than good intentions. Organisers must find volunteers with practical skills, a safe room with power points, and basic tools. Some repairs, such as work on gas appliances, are too risky and are not accepted. Volunteers also need clear safety rules, and visitors are usually asked to sign a form accepting that a repair may not succeed.",
    "In one town, organisers kept a simple record of every item brought in and whether it was fixed. The record showed that most visitors brought small kitchen appliances and that many repairs failed because spare parts were not available. The organisers therefore started a small stock of common parts, such as fuses and switches.",
    "Repair cafés cannot stop all waste, and they cannot replace professional repair shops. Still, they help items last longer, teach useful skills and strengthen local communities. Their success depends on skilled volunteers, safe practices and careful record-keeping.",
  ],
  digital: [
    "At Greenfield Engineering College, teachers noticed that many first-year students looked tired in morning classes and often checked their phones during lectures. The student welfare club decided to find out why. It conducted a short survey of 300 students. The results showed that most students used their phones for more than five hours a day, and many stayed online after midnight.",
    "The club then organised a “Digital Balance Week”. Students were encouraged to switch off notifications during classes, keep phones outside the bedroom at night and replace one hour of screen time with a sport, hobby or reading. The club put up posters, shared daily tips on the notice board and arranged a short talk by the college counsellor. Participation was voluntary, and no phones were taken away.",
    "At the end of the week, 180 students filled in a feedback form. Many said they slept earlier and felt more alert in class. However, some students found it hard to stay away from group chats because class announcements were shared there. The club has requested teachers to post important notices on the college portal as well. It plans to repeat the programme next semester and compare the results with the first survey.",
  ],
};

const CASE_CONCEPT =
  "Concept: Reading comprehension tests how well we understand a passage. Part A (5 × 1) checks exact facts through True/False statements, and each answer should be supported by a reason from the passage. Part B (5 × 2) needs short, complete answers using passage details. Answers must come only from the passage.";
const CASE_STEPS = [
  "Skim the whole passage once to understand the main idea.",
  "Read all questions and underline key words in each.",
  "For each True/False statement, scan for the matching line and compare every detail.",
  "For each short answer, find the relevant sentences and write 1–2 complete sentences in your own words.",
  "Recheck numbers, names and words such as all or only.",
];

function caseAnswer(tf: string[], short: string[]): AnswerPart[] {
  return [
    { kind: "text", text: CASE_CONCEPT },
    { kind: "text", text: "Steps:" },
    { kind: "bullets", items: CASE_STEPS },
    { kind: "text", text: "Example:" },
    { kind: "text", text: "A. True or False" },
    { kind: "bullets", items: tf },
    { kind: "text", text: "B. Short answers" },
    { kind: "bullets", items: short },
  ];
}

const passage = (paragraphs: string[]) => paragraphs.join("\n\n");

export const enreadingQuestions: Question[] = [
  {
    id: "enreading-f1",
    topicId: "enreading",
    conceptId: "en-rc-skim",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Skimming and scanning",
    marks: 2,
    statement: "What is the difference between skimming and scanning? Give one example of when you would use each.",
    answer: [
      {
        kind: "bullets",
        items: [
          "Skimming means reading a passage quickly to get the general idea or main point. We look at the title, first lines and last lines. Example: quickly reading a news article to know what it is about.",
          "Scanning means searching the passage for one specific piece of information, such as a name, number or date. Example: finding the date of the guest lecture in a notice.",
        ],
      },
      { kind: "note", text: "In a comprehension test, skim first to understand the passage, then scan to find each answer." },
    ],
    keywords: ["Skimming", "general idea", "Scanning", "specific piece of information"],
  },
  {
    id: "enreading-f2",
    topicId: "enreading",
    conceptId: "en-rc-tf",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Strategies for True/False",
    marks: 2,
    statement: "List four strategies for answering True/False questions in a reading comprehension.",
    answer: [
      { kind: "text", text: "True/False questions check whether a statement matches the passage exactly." },
      {
        kind: "bullets",
        items: [
          "Read the statement carefully and underline key words (names, numbers, all, only, never).",
          "Scan the passage to find the matching line.",
          "Mark True only if the passage says the same thing; if any part differs, mark False.",
          "Watch for extreme words like all or every, which often make a statement false, and do not use outside knowledge.",
        ],
      },
    ],
    keywords: ["matches the passage exactly", "key words", "matching line", "extreme words"],
  },
  {
    id: "enreading-f3",
    topicId: "enreading",
    conceptId: "en-rc-fact",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Fact vs opinion",
    marks: 2,
    statement: "What is the difference between a fact and an opinion in a passage? Give one example of each.",
    answer: [
      {
        kind: "bullets",
        items: [
          "A fact is a statement that can be checked and proved true or false. Example: The survey was conducted among 300 students.",
          "An opinion is a personal belief or feeling that cannot be proved. It often uses words like I think, best, should, beautiful. Example: Online classes are the best way to learn.",
        ],
      },
      { kind: "note", text: "Telling them apart helps us answer comprehension questions using only what the passage states." },
    ],
    keywords: ["fact", "checked and proved", "opinion", "cannot be proved"],
  },
  {
    id: "enreading-f4",
    topicId: "enreading",
    conceptId: "en-rc-main",
    code: "F4",
    classification: "F",
    important: false,
    subtopic: "Finding the main idea",
    marks: 2,
    statement: "What is the main idea of a passage? How can a reader find it quickly?",
    answer: [
      { kind: "text", text: "The main idea is the central point the writer wants to communicate; all other sentences support it." },
      {
        kind: "bullets",
        items: [
          "Read the title and the first paragraph — the main idea is often stated there.",
          "Read the last paragraph, which usually sums up the idea.",
          "Ask, “What is the passage mostly about?” and answer in one sentence.",
          "Example: in a passage about repair cafés, the main idea is that community repair events reduce waste and teach skills.",
        ],
      },
    ],
    keywords: ["central point", "title and the first paragraph", "last paragraph", "mostly about"],
  },
  {
    id: "enreading-a1",
    topicId: "enreading",
    conceptId: "en-rc-vocab",
    code: "A1",
    classification: "A",
    important: false,
    subtopic: "Short passage: title, vocabulary, idea",
    marks: 5,
    statement: `Read the passage and answer the questions that follow.\n\n${passage(PASSAGES.volunteering)}\n\n(a) Suggest a suitable title for the passage.\n(b) Give the meaning of the following words as used in the passage: (i) initiative (ii) sensibly\n(c) State the main idea of the passage in one or two sentences.`,
    answer: [
      {
        kind: "text",
        text: "Concept: This task checks overall understanding (title and main idea) and vocabulary from context. The answers must come from the passage, not from outside knowledge. Marks: title (1), two word meanings (2), main idea (2).",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Skim the passage once to understand the topic.",
          "For the title, choose a short phrase that covers the whole passage, not one detail.",
          "For each word, read the sentence around it and replace it with a simple word that keeps the meaning.",
          "For the main idea, combine the opening point and the concluding sentence in your own words.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(a) Title: Volunteering: Good for the Community and the Student",
          "(b) (i) initiative — the ability to start or do useful things on your own without being told. (ii) sensibly — wisely and practically, in a balanced way.",
          "(c) Volunteering helps students develop skills such as communication, planning and teamwork that employers value, and it gives them a sense of purpose. However, it should be planned to fit their timetable so that it benefits both the community and the student.",
        ],
      },
    ],
    keywords: ["title", "vocabulary from context", "main idea"],
  },
  {
    id: "enreading-a2",
    topicId: "enreading",
    conceptId: "en-rc-case",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Case study: campus food waste",
    marks: 15,
    statement: `Read the case study and answer the questions that follow.\n\n${passage(PASSAGES.food)}\n\nA. State whether each statement is True or False. (5 × 1 = 5 marks)\ni. The student council formed a team that included cafeteria staff and university facilities staff.\nii. Students said they wanted larger portions and fewer ingredient details.\niii. The cafeteria offered a discounted meal during the final hour of service.\niv. Students were allowed to distribute surplus food without staff supervision.\nv. The university is considering a collection point near the library.\n\nB. Answer the following questions. (5 × 2 = 10 marks)\ni. What problem did the student council identify?\nii. Name two changes the cafeteria made in response to student feedback.\niii. How was untouched surplus food transferred to the community centre?\niv. What difficulty continued after three months?\nv. Why does the council plan to continue recording food waste and gathering feedback?`,
    answer: caseAnswer(
      [
        "(i) True — the team included cafeteria staff, student volunteers and the university’s facilities office.",
        "(ii) False — students wanted smaller portions and clearer information about ingredients.",
        "(iii) True — the cafeteria offered a discounted meal during the final hour of service.",
        "(iv) False — students were not allowed to handle or distribute food without staff supervision.",
        "(v) True — the university is considering adding a collection point near the library.",
      ],
      [
        "(i) The student council identified that large quantities of unsold food from the campus cafeteria were being discarded. It also noticed that many students were buying packaged meals between classes.",
        "(ii) The cafeteria introduced half portions and displayed ingredient labels. It also offered a discounted meal during the final hour of service.",
        "(iii) Untouched surplus food that met safety standards was packed and given to a nearby community centre, which collected it each evening. The cafeteria manager used a daily checklist for packing, labelling and handing over the food.",
        "(iv) Some students continued to buy packaged meals because they had limited time between classes.",
        "(v) The council wants to measure the results of the changes and identify further improvements. This will help the university make informed decisions about collection points and service hours.",
      ],
    ),
    keywords: ["Part A (5 × 1)", "Part B (5 × 2)", "only from the passage"],
  },
  {
    id: "enreading-a3",
    topicId: "enreading",
    conceptId: "en-rc-case",
    code: "A3",
    classification: "A",
    important: true,
    subtopic: "Passage: community repair cafés",
    marks: 15,
    statement: `Read the passage and answer the questions that follow.\n\n${passage(PASSAGES.repair)}\n\nA. State whether each statement is True or False. (5 × 1 = 5 marks)\ni. Making new products uses energy, water and raw materials.\nii. At a repair café, visitors leave their items and collect them the following week.\niii. Repairs on gas appliances are usually accepted at repair cafés.\niv. The town’s record showed that many repairs failed because spare parts were not available.\nv. Repair cafés are meant to replace professional repair shops.\n\nB. Answer the following questions. (5 × 2 = 10 marks)\ni. Why do discarded goods create a problem?\nii. Give two benefits of repair cafés for visitors.\niii. What does a repair café need apart from good intentions?\niv. What did the town’s record show, and how did the organisers respond?\nv. What three factors does the passage identify as important for the success of repair cafés?`,
    answer: caseAnswer(
      [
        "(i) True — the passage says making new products uses energy, water and raw materials.",
        "(ii) False — a volunteer repairs the item together with the visitor, who watches each step.",
        "(iii) False — work on gas appliances is too risky and is not accepted.",
        "(iv) True — many repairs failed because spare parts were not available.",
        "(v) False — the passage says repair cafés cannot replace professional repair shops.",
      ],
      [
        "(i) Discarded goods fill landfills, even though many could be used for years if a small part were fixed. Replacing them with new products also uses energy, water and raw materials.",
        "(ii) Visitors get their broken items fixed free of cost, and they learn how to repair similar problems themselves by watching each step. They can also meet neighbours over tea and conversation.",
        "(iii) It needs volunteers with practical skills, a safe room with power points and basic tools. It also needs clear safety rules and a form in which visitors accept that a repair may not succeed.",
        "(iv) The record showed that most visitors brought small kitchen appliances and that many repairs failed because spare parts were not available. The organisers responded by starting a small stock of common parts such as fuses and switches.",
        "(v) The three factors are skilled volunteers, safe practices and careful record-keeping.",
      ],
    ),
    keywords: ["Part A (5 × 1)", "Part B (5 × 2)", "only from the passage"],
  },
  {
    id: "enreading-a4",
    topicId: "enreading",
    conceptId: "en-rc-case",
    code: "A4",
    classification: "A",
    important: true,
    subtopic: "Case study: digital balance week",
    marks: 15,
    statement: `Read the case study and answer the questions that follow.\n\n${passage(PASSAGES.digital)}\n\nA. State whether each statement is True or False.\ni. The survey was conducted among 300 students.\nii. Phones were collected from students during the Digital Balance Week.\niii. The college counsellor gave a short talk.\niv. All the students who took the survey filled in the feedback form.\nv. The club plans to repeat the programme next semester.\n\nB. Answer the following questions.\ni. What problems did teachers notice among first-year students?\nii. Name two things students were encouraged to do during the week.\niii. What positive results did students report?\niv. Why did some students find it hard to stay away from group chats?\nv. What two steps has the club taken or planned after the week?`,
    answer: caseAnswer(
      [
        "(i) True — the club conducted a short survey of 300 students.",
        "(ii) False — participation was voluntary and no phones were taken away.",
        "(iii) True — the club arranged a short talk by the college counsellor.",
        "(iv) False — 300 students took the survey, but only 180 filled in the feedback form.",
        "(v) True — the club plans to repeat the programme next semester.",
      ],
      [
        "(i) Teachers noticed that many first-year students looked tired in morning classes. They also often checked their phones during lectures.",
        "(ii) Students were encouraged to switch off notifications during classes and keep phones outside the bedroom at night. They were also asked to replace one hour of screen time with a sport, hobby or reading.",
        "(iii) Many students said they slept earlier. They also felt more alert in class.",
        "(iv) Class announcements were shared in the group chats, so students feared missing important information if they stayed away.",
        "(v) The club has requested teachers to post important notices on the college portal as well. It also plans to repeat the programme next semester and compare the results with the first survey.",
      ],
    ),
    keywords: ["Part A (5 × 1)", "Part B (5 × 2)", "only from the passage"],
  },
];
