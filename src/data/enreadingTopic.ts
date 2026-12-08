import type { Topic } from "../types";
import { enreadingQuestions } from "./enreading";
import { checkTopics } from "./ennounsTopic";

const PATTERN = { heading: "Pattern", panel: "Pattern" };

export const enreadingTopics: Topic[] = [
  {
    id: "enreading",
    title: "Reading Comprehension",
    summary: "Skimming and scanning, True/False strategies, fact vs opinion, the main idea, word meanings from context and choosing a title, and answering case-study passages.",
    counts: { total: 8, foundational: 4, applied: 4, important: 3 },
    concepts: [
      {
        id: "en-rc-skim",
        title: "Skimming and scanning",
        summary: "Skim for the big picture; scan for one exact detail.",
        demo: "en-rc-skim",
        definition: {
          term: "Skimming / scanning",
          text: "Skimming means reading a passage quickly to get the general idea or main point. We look at the title, first lines and last lines. Scanning means searching the passage for one specific piece of information, such as a name, number or date.",
        },
        memory: [
          "Skim: the title, first lines and last lines → the general idea.",
          "Example: quickly reading a news article to know what it is about.",
          "Scan: search for a name, number or date.",
          "Example: finding the date of the guest lecture in a notice.",
          "In a test: skim first to understand the passage, then scan to find each answer.",
        ],
        syntax: "1. Skim: title + first line + last line → main point\n2. Scan: key word from the question → matching line",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Skimming vs scanning",
            headers: ["", "Skimming", "Scanning"],
            rows: [
              ["Goal", "The general idea or main point", "One specific piece of information"],
              ["What you read", "The title, first lines and last lines", "Only the part with the name, number or date"],
              ["Example", "Quickly reading a news article to know what it is about", "Finding the date of the guest lecture in a notice"],
              ["When in a test", "First, to understand the passage", "Then, to find each answer"],
            ],
            memory: "Skim for the gist, scan for the detail.",
          },
        ],
        questionIds: ["enreading-f1"],
        searchTerms: ["skimming", "scanning", "general idea", "specific information", "news article", "notice"],
      },
      {
        id: "en-rc-tf",
        title: "Strategies for True/False",
        summary: "True only if every detail matches the passage exactly.",
        demo: "en-rc-tf",
        definition: {
          term: "True/False questions",
          text: "True/False questions check whether a statement matches the passage exactly.",
        },
        memory: [
          "Underline key words (names, numbers, all, only, never).",
          "Scan the passage to find the matching line.",
          "Mark True only if the passage says the same thing; if any part differs, mark False.",
          "Extreme words like all or every often make a statement false.",
          "Do not use outside knowledge.",
        ],
        syntax: "Key words → matching line → compare every detail → True / False + reason",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Extreme words in the A4 statements",
            headers: ["Statement", "Passage says", "Answer"],
            rows: [
              ["All the students who took the survey filled in the feedback form.", "300 took the survey; 180 filled in the feedback form", "False"],
              ["Phones were collected from students during the Digital Balance Week.", "Participation was voluntary, and no phones were taken away", "False"],
              ["The survey was conducted among 300 students.", "It conducted a short survey of 300 students", "True"],
            ],
            memory: "One different detail makes it False.",
          },
        ],
        questionIds: ["enreading-f2"],
        searchTerms: ["true false", "key words", "extreme words", "all", "only", "never", "matching line"],
      },
      {
        id: "en-rc-fact",
        title: "Fact vs opinion",
        summary: "Can it be proved? Fact. Is it someone’s feeling? Opinion.",
        demo: "en-rc-fact",
        definition: {
          term: "Fact / opinion",
          text: "A fact is a statement that can be checked and proved true or false. An opinion is a personal belief or feeling that cannot be proved. It often uses words like I think, best, should, beautiful.",
        },
        memory: [
          "Fact: The survey was conducted among 300 students.",
          "Opinion: Online classes are the best way to learn.",
          "Opinion words: I think, best, should, beautiful.",
          "Answer comprehension questions using only what the passage states.",
        ],
        syntax: "Can it be checked? → fact\nI think / best / should / beautiful → opinion",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Fact vs opinion",
            headers: ["", "Fact", "Opinion"],
            rows: [
              ["Meaning", "Can be checked and proved true or false", "A personal belief or feeling that cannot be proved"],
              ["Clue words", "Numbers, names, dates", "I think, best, should, beautiful"],
              ["Example", "The survey was conducted among 300 students.", "Online classes are the best way to learn."],
            ],
            memory: "Check it → fact. Feel it → opinion.",
          },
        ],
        questionIds: ["enreading-f3"],
        searchTerms: ["fact", "opinion", "i think", "best", "should", "proved"],
      },
      {
        id: "en-rc-main",
        title: "Finding the main idea",
        summary: "The main idea is what the whole passage is about.",
        demo: "en-rc-main",
        definition: {
          term: "Main idea",
          text: "The main idea is the central point the writer wants to communicate; all other sentences support it.",
        },
        memory: [
          "Read the title and the first paragraph — the main idea is often stated there.",
          "Read the last paragraph, which usually sums up the idea.",
          "Ask, “What is the passage mostly about?” and answer in one sentence.",
          "Repair cafés: community repair events reduce waste and teach skills.",
        ],
        syntax: "Title + first paragraph + last paragraph → “What is it mostly about?” → one sentence",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Main idea vs detail",
            headers: ["", "Main idea", "Detail"],
            rows: [
              ["Covers", "The whole passage", "One part of it"],
              ["Where", "Title, first paragraph, last paragraph", "Anywhere in the middle"],
              ["Repair cafés", "Community repair events reduce waste and teach skills", "Visitors bring a lamp, a torn bag or a radio"],
            ],
            memory: "All other sentences support the main idea.",
          },
        ],
        questionIds: ["enreading-f4"],
        alsoShowQuestionIds: ["enreading-a1"],
        searchTerms: ["main idea", "central point", "title", "first paragraph", "last paragraph"],
      },
      {
        id: "en-rc-vocab",
        title: "Word meaning from context and choosing a title",
        summary: "Guess a word’s meaning from the sentence around it.",
        demo: "en-rc-vocab",
        definition: {
          term: "Vocabulary from context",
          text: "This task checks overall understanding (title and main idea) and vocabulary from context. The answers must come from the passage, not from outside knowledge. For each word, read the sentence around it and replace it with a simple word that keeps the meaning.",
        },
        memory: [
          "Title: a short phrase that covers the whole passage, not one detail.",
          "initiative — the ability to start or do useful things on your own without being told.",
          "sensibly — wisely and practically, in a balanced way.",
          "Main idea: combine the opening point and the concluding sentence in your own words.",
          "Marks: title (1), two word meanings (2), main idea (2).",
        ],
        syntax: "Word → its sentence → a simple word that keeps the meaning",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "A1 answers",
            headers: ["Part", "Answer"],
            rows: [
              ["(a) Title", "Volunteering: Good for the Community and the Student"],
              ["(b)(i) initiative", "The ability to start or do useful things on your own without being told"],
              ["(b)(ii) sensibly", "Wisely and practically, in a balanced way"],
            ],
            memory: "Use the sentence around the word, not a dictionary.",
          },
        ],
        questionIds: ["enreading-a1"],
        searchTerms: ["vocabulary", "context", "initiative", "sensibly", "title", "volunteering"],
      },
      {
        id: "en-rc-case",
        title: "Case studies and passages",
        summary: "Every answer must come from the passage, not your own knowledge.",
        demo: "en-rc-case",
        definition: {
          term: "Case-study comprehension",
          text: "Reading comprehension tests how well we understand a passage. Part A (5 × 1) checks exact facts through True/False statements, and each answer should be supported by a reason from the passage. Part B (5 × 2) needs short, complete answers using passage details. Answers must come only from the passage.",
        },
        memory: [
          "Skim the whole passage once to understand the main idea.",
          "Read all questions and underline key words in each.",
          "For each True/False statement, scan for the matching line and compare every detail.",
          "Short answers: 1–2 complete sentences in your own words.",
          "Recheck numbers, names and words such as all or only.",
        ],
        syntax: "Part A: True/False — reason from the passage (5 × 1)\nPart B: 1–2 complete sentences (5 × 2)",
        syntaxLabel: { heading: "Pattern", panel: "15 marks" },
        comparisons: [
          {
            title: "The three passages",
            headers: ["Passage", "Main idea", "A trap in Part A"],
            rows: [
              ["Campus food waste (A2)", "A team cut cafeteria food waste with feedback and redistribution", "larger portions (students wanted smaller)"],
              ["Repair cafés (A3)", "Community repair events reduce waste and teach skills", "meant to replace professional repair shops (they cannot)"],
              ["Digital balance week (A4)", "A voluntary week helped students use phones less", "All the students … filled in the feedback form (only 180)"],
            ],
            memory: "Every answer comes from the passage.",
          },
        ],
        questionIds: ["enreading-a2", "enreading-a3", "enreading-a4"],
        searchTerms: ["case study", "food waste", "repair cafe", "digital balance", "true or false", "short answers"],
      },
    ],
    revision: [
      { label: "Skim", text: "Read quickly for the general idea: title, first lines, last lines.", conceptId: "en-rc-skim" },
      { label: "Scan", text: "Search for one specific piece of information: a name, number or date.", conceptId: "en-rc-skim" },
      { label: "True/False", text: "Underline key words, find the matching line, True only if every detail matches; watch all, every, only.", conceptId: "en-rc-tf" },
      { label: "Fact / opinion", text: "A fact can be checked; an opinion uses I think, best, should, beautiful.", conceptId: "en-rc-fact" },
      { label: "Main idea", text: "The central point: look at the title, first and last paragraphs.", conceptId: "en-rc-main" },
      { label: "Word meaning", text: "Read the sentence around it; replace it with a simple word that keeps the meaning.", conceptId: "en-rc-vocab" },
      { label: "Case study", text: "Part A (5 × 1) True/False with a reason; Part B (5 × 2) short complete answers from the passage.", conceptId: "en-rc-case" },
    ],
    quickCheck: [
      {
        id: "enreading-q1",
        prompt: "Finding the date of the guest lecture in a notice is…",
        options: ["Skimming", "Scanning"],
        answer: 1,
        explanation: "Scanning means searching the passage for one specific piece of information.",
      },
      {
        id: "enreading-q2",
        prompt: "Which word often makes a True/False statement false?",
        options: ["all", "students", "week"],
        answer: 0,
        explanation: "Watch for extreme words like all or every.",
      },
      {
        id: "enreading-q3",
        prompt: "“Online classes are the best way to learn.” is…",
        options: ["A fact", "An opinion"],
        answer: 1,
        explanation: "It uses best and cannot be proved.",
      },
      {
        id: "enreading-q4",
        prompt: "Where is the main idea often stated?",
        options: ["In the title and the first paragraph", "In the middle of the passage"],
        answer: 0,
        explanation: "Read the title and the first paragraph — the main idea is often stated there.",
      },
      {
        id: "enreading-q5",
        context: "From a passage on student volunteering: “Students who teach basic computer skills to schoolchildren, for example, learn to explain ideas patiently and clearly. Those who help organise blood donation camps develop planning and teamwork skills. Employers value these experiences because they show initiative and responsibility.”",
        prompt: "In this passage, “initiative” means…",
        options: ["the ability to start or do useful things on your own without being told", "a charity event", "a type of exam"],
        answer: 0,
        explanation: "Read the sentence around it: employers value experiences that show initiative and responsibility — students choosing to teach or organise camps on their own.",
      },
      {
        id: "enreading-q6",
        context: "From the passage: “It conducted a short survey of 300 students.” … “At the end of the week, 180 students filled in a feedback form.”",
        prompt: "True or False: “All the students who took the survey filled in the feedback form.”",
        options: ["True", "False"],
        answer: 1,
        explanation: "300 students took the survey, but only 180 filled in the feedback form.",
      },
      {
        id: "enreading-q7",
        prompt: "How long should each Part B short answer be?",
        options: ["1–2 complete sentences", "One word", "A full paragraph"],
        answer: 0,
        explanation: "Write 1–2 complete sentences in your own words.",
      },
    ],
  },
];

checkTopics(enreadingTopics, enreadingQuestions);
