import type { Topic } from "../types";
import { ensentenceQuestions } from "./ensentence";
import { checkTopics } from "./ennounsTopic";

const PATTERN = { heading: "Pattern", panel: "Pattern" };

export const ensentenceTopics: Topic[] = [
  {
    id: "ensentence",
    title: "Sentence Formation",
    summary: "Subject–Verb–Object order, the four types of sentences, rearranging phrases and sentences, combining sentences with conjunctions, and forming questions.",
    counts: { total: 6, foundational: 3, applied: 3, important: 2 },
    concepts: [
      {
        id: "en-se-svo",
        title: "Parts of a sentence: Subject–Verb–Object",
        summary: "Who did it, what they did, to what: Priya wrote a report.",
        demo: "en-se-svo",
        definition: {
          term: "Subject–Verb–Object",
          text: "A simple English sentence has a subject (the doer), a verb (the action) and often an object (the receiver of the action). English normally follows the Subject–Verb–Object (SVO) order. Extra details of time or place usually come at the end.",
        },
        memory: [
          "Subject = the doer. Verb = the action. Object = the receiver of the action.",
          "English normally follows Subject–Verb–Object order.",
          "Extra details of time or place usually come at the end.",
          "A report wrote Priya: changing the order makes the meaning wrong.",
          "Priya (S) wrote (V) a report (O) yesterday (time).",
        ],
        syntax: "Subject + Verb + Object + (time / place)\nPriya   + wrote + a report + yesterday",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "The parts of Priya’s sentence",
            headers: ["Part", "Job", "In the example"],
            rows: [
              ["Subject (S)", "The doer", "Priya"],
              ["Verb (V)", "The action", "wrote"],
              ["Object (O)", "The receiver of the action", "a report"],
              ["Time / place", "Extra detail, usually at the end", "yesterday"],
            ],
            memory: "Who did it, what they did, to what, then when.",
          },
        ],
        questionIds: ["ensentence-f1"],
        searchTerms: ["svo", "subject verb object", "doer", "action", "receiver", "priya wrote a report"],
      },
      {
        id: "en-se-types",
        title: "Types of sentences by purpose",
        summary: "Tell, ask, order or exclaim: the end mark shows which.",
        demo: "en-se-types",
        definition: {
          term: "Sentence types by purpose",
          text: "Declarative (statement) gives information and ends with a full stop. Interrogative (question) asks something and ends with a question mark. Imperative (command/request) gives an order or request. Exclamatory shows strong feeling and ends with an exclamation mark.",
        },
        memory: [
          "Declarative: The exam starts at ten.",
          "Interrogative: Have you submitted the form?",
          "Imperative: Please close the door.",
          "Exclamatory: What a wonderful performance!",
        ],
        syntax: "Statement → .   Question → ?   Command/request → .   Strong feeling → !",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Four types of sentences",
            headers: ["Type", "Purpose", "Ends with", "Example"],
            rows: [
              ["Declarative", "Statement: gives information", "Full stop", "The exam starts at ten."],
              ["Interrogative", "Question: asks something", "Question mark", "Have you submitted the form?"],
              ["Imperative", "Command/request: gives an order or request", "—", "Please close the door."],
              ["Exclamatory", "Shows strong feeling", "Exclamation mark", "What a wonderful performance!"],
            ],
            memory: "Tell, ask, order, feel.",
          },
        ],
        questionIds: ["ensentence-f2"],
        searchTerms: ["declarative", "interrogative", "imperative", "exclamatory", "statement", "question", "command", "exclamation mark"],
      },
      {
        id: "en-se-rearrange",
        title: "Rearranging phrases",
        summary: "Doer first, then the action, then the object, time at the end.",
        demo: "en-se-rearrange",
        definition: {
          term: "Rearranging phrases",
          text: "Subject (The students) + helping verb (have) + main verb (completed) + object (their assignments). Subject (The coordinator) + verb (reviews) + object (the report) + time phrase at the end (every Friday). Each sentence starts with a capital letter and ends with a full stop.",
        },
        memory: [
          "Find the subject first.",
          "The helping verb comes before the main verb: have completed.",
          "The object follows the verb.",
          "A time phrase goes at the end: every Friday.",
          "Start with a capital letter; end with a full stop.",
        ],
        syntax: "Subject + helping verb + main verb + object\nSubject + verb + object + time phrase",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "The two F3 answers",
            headers: ["Jumbled", "Rearranged"],
            rows: [
              ["completed / the students / have / their assignments", "The students have completed their assignments."],
              ["every Friday / the coordinator / the report / reviews", "The coordinator reviews the report every Friday."],
            ],
            memory: "Subject first, time last.",
          },
        ],
        questionIds: ["ensentence-f3"],
        searchTerms: ["rearrange", "jumbled phrases", "helping verb", "time phrase", "coordinator", "assignments"],
      },
      {
        id: "en-se-order",
        title: "Ordering sentences into a paragraph",
        summary: "Introduce first, then follow First, Next, After that, Finally.",
        demo: "en-se-order",
        definition: {
          term: "Paragraph order",
          text: "A paragraph must follow a logical order. The first sentence introduces the situation, and sequence words (First, Next, After that, Finally) show the order of the remaining actions.",
        },
        memory: [
          "The opening sentence introduces the person or topic and has no sequence word.",
          "Sequence words: First → Next → After that → Finally.",
          "Pronouns (she) come after the name (Meera) is introduced.",
          "Correct order: B → D → C → E → A.",
        ],
        syntax: "Opening sentence → First, … → Next, … → After that, … → Finally, …",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Clues in the A1 sentences",
            headers: ["Sentence", "Clue", "Position"],
            rows: [
              ["(B) Meera was asked to prepare a report…", "Introduces Meera; no sequence word", "1st"],
              ["(D) First, she met the facilities manager…", "First", "2nd"],
              ["(C) Next, she visited the hostels…", "Next", "3rd"],
              ["(E) After that, she organised the data…", "After that", "4th"],
              ["(A) Finally, she submitted the report…", "Finally", "5th"],
            ],
            memory: "Name first, then First, Next, After that, Finally.",
          },
        ],
        questionIds: ["ensentence-a1"],
        searchTerms: ["jumbled sentences", "paragraph order", "sequence words", "first next after that finally", "meera"],
      },
      {
        id: "en-se-combine",
        title: "Combining sentences with conjunctions",
        summary: "Join short sentences with the right linking word to show how they connect.",
        demo: "en-se-combine",
        definition: {
          term: "Conjunctions",
          text: "Joining short sentences with conjunctions makes writing smoother and shows the link between ideas. And adds, or gives a choice, so shows result, because shows reason and although shows contrast.",
        },
        memory: [
          "Find the link: reason, result, contrast, choice or addition.",
          "although can start the sentence, with a comma after the first part.",
          "Use a comma before so.",
          "Remove repeated words so the sentence is not wordy.",
        ],
        syntax: "Although A, B.   A, so B.   A because B.   A or B.   A and B.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Five conjunctions",
            headers: ["Conjunction", "Link", "Example"],
            rows: [
              ["and", "Addition", "Anil writes well and is a good speaker."],
              ["or", "Choice", "She can join the dance club or the music club."],
              ["so", "Result", "Ravi studied hard, so he passed with distinction."],
              ["because", "Reason", "The lab was closed because it was a holiday."],
              ["although", "Contrast", "Although the bus was late, we reached college on time."],
            ],
            memory: "and adds, or chooses, so results, because explains, although contrasts.",
          },
        ],
        questionIds: ["ensentence-a2"],
        searchTerms: ["combine sentences", "conjunction", "although", "because", "so", "and", "or", "contrast", "reason"],
      },
      {
        id: "en-se-question",
        title: "Forming questions",
        summary: "Move the helping verb to the front, or add do / does / did.",
        demo: "en-se-question",
        definition: {
          term: "Forming questions",
          text: "To form a question in English, the helping verb comes before the subject. If the statement has no helping verb, we add do/does/did, and the main verb goes back to its base form. Wh- words (where, when) come at the very start.",
        },
        memory: [
          "Helping verb (has, is, can) → move it before the subject: Has she finished the assignment?",
          "No helping verb → do (plural/I/you), does (he/she/it) or did (past).",
          "After do/does/did the main verb goes back to its base form: lives → live, went → go.",
          "Wh- word first: Where does Rahul live?",
          "End with a question mark.",
        ],
        syntax: "Helping verb + subject + main verb …?\n(Wh- word) + do/does/did + subject + base verb …?",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Statement to question",
            headers: ["Statement", "Question", "How"],
            rows: [
              ["She has finished the assignment.", "Has she finished the assignment?", "Helping verb has moves to the front"],
              ["The students attend the workshop on Monday.", "Do the students attend the workshop on Monday?", "Add do (plural)"],
              ["Rahul lives in Pune.", "Where does Rahul live?", "Where + does; lives → live"],
              ["The seminar starts at 10 a.m.", "When does the seminar start?", "When + does; starts → start"],
              ["They went to the library.", "Did they go to the library?", "Add did (past); went → go"],
            ],
            memory: "Helper to the front; no helper, add do/does/did.",
          },
        ],
        questionIds: ["ensentence-a3"],
        searchTerms: ["forming questions", "helping verb", "do does did", "base form", "where", "when", "question mark"],
      },
    ],
    revision: [
      { label: "SVO", text: "Subject (doer) + verb (action) + object (receiver); time at the end: Priya wrote a report yesterday.", conceptId: "en-se-svo" },
      { label: "Four types", text: "Declarative (.), interrogative (?), imperative (order/request), exclamatory (!).", conceptId: "en-se-types" },
      { label: "Rearranging", text: "Subject + helping verb + main verb + object (+ time): The students have completed their assignments.", conceptId: "en-se-rearrange" },
      { label: "Paragraph order", text: "Opening sentence, then First → Next → After that → Finally. A1: B → D → C → E → A.", conceptId: "en-se-order" },
      { label: "Conjunctions", text: "and adds, or gives a choice, so shows result, because shows reason, although shows contrast.", conceptId: "en-se-combine" },
      { label: "Punctuation", text: "A comma before so; a comma after an although clause at the start.", conceptId: "en-se-combine" },
      { label: "Questions", text: "Helping verb before the subject; otherwise add do/does/did and use the base form.", conceptId: "en-se-question" },
    ],
    quickCheck: [
      {
        id: "ensentence-q1",
        prompt: "In “Priya wrote a report yesterday”, a report is the…",
        options: ["Subject", "Verb", "Object"],
        answer: 2,
        explanation: "The object is the receiver of the action.",
      },
      {
        id: "ensentence-q2",
        prompt: "“Please close the door.” is…",
        options: ["Declarative", "Imperative", "Exclamatory"],
        answer: 1,
        explanation: "Imperative (command/request): gives an order or request.",
      },
      {
        id: "ensentence-q3",
        context: "Put these word groups in the right order to make a sentence: every Friday / the coordinator / the report / reviews",
        prompt: "Which order is correct?",
        options: ["The coordinator reviews the report every Friday.", "Every Friday the report reviews the coordinator.", "The report reviews the coordinator every Friday."],
        answer: 0,
        explanation: "Subject + verb + object + time phrase at the end.",
      },
      {
        id: "ensentence-q4",
        context: "Jumbled sentences: (A) Finally, she submitted the report a day before the deadline. (B) Meera was asked to prepare a report on campus recycling. (C) Next, she visited the hostels and recorded how much waste they produced. (D) First, she met the facilities manager to collect data. (E) After that, she organised the data into tables and wrote her findings.",
        prompt: "Which sentence should open the paragraph?",
        options: ["(D) First, she met the facilities manager…", "(B) Meera was asked to prepare a report…", "(A) Finally, she submitted the report…"],
        answer: 1,
        explanation: "The opening sentence introduces the person (Meera) and has no sequence word like First or Finally.",
      },
      {
        id: "ensentence-q5",
        prompt: "The bus was late. We reached college on time. Which conjunction joins them?",
        options: ["because", "although", "so"],
        answer: 1,
        explanation: "The link is contrast: Although the bus was late, we reached college on time.",
      },
      {
        id: "ensentence-q6",
        context: "Turn the sentence into a question of the type given in brackets.",
        prompt: "Rahul lives in Pune. (Where)",
        options: ["Where Rahul lives?", "Where does Rahul live?", "Where does Rahul lives?"],
        answer: 1,
        explanation: "Add does (he) and change lives to its base form live.",
      },
      {
        id: "ensentence-q7",
        context: "Turn the sentence into a question of the type given in brackets.",
        prompt: "They went to the library. (Yes/No)",
        options: ["Did they go to the library?", "Did they went to the library?", "Do they went to the library?"],
        answer: 0,
        explanation: "Past → did; went goes back to its base form go.",
      },
    ],
  },
];

checkTopics(ensentenceTopics, ensentenceQuestions);
