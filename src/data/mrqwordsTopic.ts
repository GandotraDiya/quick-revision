import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { PATTERN, qc } from "./mreShared";
import { mrqwordsQuestions } from "./mrqwords";

export const mrqwordsTopics: Topic[] = [
  {
    id: "mrqwords",
    title: "Question Words",
    summary: "Each question word asks about one thing: What time (clock time), Where (a place), Who (a person), Which (a choice), How long (duration). In the Present Simple: Question word + do/does + subject + base verb? The Set 1 Q2 bus timetable puts it to work.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "en-mr-qw-words",
        title: "What each question word asks about",
        summary: "Each question word asks for one kind of answer.",
        demo: "en-mr-qw-words",
        definition: {
          term: "Question words",
          text: "What: a thing or information. What time: clock time. Where: a place. When: a time or day. Who: a person. Whose: the owner. Which: a choice from a group. Why: a reason. How: the way or condition. How many: a number of countable things. How long: duration.",
        },
        memory: [
          "What time → clock time: What time does the bus leave?",
          "Where → a place; When → a time or day.",
          "Who → a person; Whose → the owner.",
          "Which → a choice from a group: Which bus arrives first?",
          "Why → a reason; How → the way or condition.",
          "How many → a number of countable things; How long → duration.",
        ],
        syntax: "Who        → a person      → Who drives the bus?\nHow long   → duration      → How long does the journey take?\nWhich      → a choice      → Which bus arrives first?",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Question words that look alike",
            headers: ["Question word", "Asks about", "Example"],
            rows: [
              ["When", "a time or day", "When is the exam?"],
              ["What time", "clock time", "What time does the bus leave?"],
              ["How long", "duration", "How long does the journey take?"],
              ["Who", "a person", "Who drives the bus?"],
              ["Whose", "the owner", "Whose bag is this?"],
            ],
            memory: "When = day or time; What time = the clock; How long = how much time.",
          },
        ],
        questionIds: ["mrqwords-f1"],
        searchTerms: ["question words", "wh- words", "what time", "where", "when", "who", "whose", "which", "why", "how many", "how long"],
      },
      {
        id: "en-mr-qw-order",
        title: "Word order of a Wh- question",
        summary: "Question word, then do or does, then the person, then the action.",
        demo: "en-mr-qw-order",
        definition: {
          term: "Wh- question order",
          text: "Question word + do/does + subject + base verb? With “be”, use: Question word + am/is/are + subject? When the question word is the subject, no do/does is needed.",
        },
        memory: [
          "Question word + do/does + subject + base verb?",
          "Where does the Route 1 bus depart from? (not “Where the bus departs?”)",
          "With be: Where is the library?",
          "Question word is the subject → no do/does: Who drives the Uppal bus?",
        ],
        syntax: "Question word + do/does + subject + base verb?\nWhere         + does    + the Route 1 bus + depart from?\nQuestion word + am/is/are + subject?\nWhere         + is        + the library?",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Three shapes of a Wh- question",
            headers: ["Shape", "Example"],
            rows: [
              ["Question word + do/does + subject + base verb?", "Where does the Route 1 bus depart from?"],
              ["Question word + am/is/are + subject?", "Where is the library?"],
              ["Question word as the subject (no do/does)", "Who drives the Uppal bus?"],
            ],
            memory: "does takes the -s; the main verb goes back to its base form.",
          },
        ],
        questionIds: ["mrqwords-f2"],
        searchTerms: ["word order", "wh- question", "do does", "base verb", "where does", "who drives", "where is the library"],
      },
      {
        id: "en-mr-qw-bus",
        title: "Questions from the bus timetable (Set 1 Q2)",
        summary: "Five different question words, each answered from the table.",
        demo: "en-mr-qw-bus",
        definition: {
          term: "Framing questions from a table",
          text: "For each pair, award ½ for a correctly framed question and ½ for an accurate answer. The five questions should begin with different question words or phrases.",
        },
        memory: [
          "(1) What time does the Secunderabad bus depart? 7:15 a.m.",
          "(2) Which bus arrives at college first? Route 2, the Kompally bus.",
          "(3) Who drives the Uppal bus? Mr Imran.",
          "(4) How long does the Kompally bus take to reach college? 50 minutes.",
          "(5) Where does the Route 1 bus depart from? Secunderabad.",
          "Kompally: 7:30 a.m. → 8:20 a.m. = 50 minutes.",
        ],
        syntax: "What time / How long / Where + does + the … bus + base verb?\nWhich bus / Who + verb-s …? (the question word is the subject)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Five questions, five answers",
            headers: ["Question", "Answer"],
            rows: [
              ["What time does the Secunderabad bus depart?", "7:15 a.m."],
              ["Which bus arrives at college first?", "Route 2, the Kompally bus."],
              ["Who drives the Uppal bus?", "Mr Imran."],
              ["How long does the Kompally bus take to reach college?", "50 minutes."],
              ["Where does the Route 1 bus depart from?", "Secunderabad."],
            ],
            memory: "Five different question words, each answered from the table.",
          },
        ],
        questionIds: ["mrqwords-a1"],
        searchTerms: ["bus timetable", "frame questions", "set 1 q2", "secunderabad", "kompally", "uppal", "50 minutes"],
      },
    ],
    revision: [
      { label: "Who / Whose", text: "Who: a person. Whose: the owner.", conceptId: "en-mr-qw-words" },
      { label: "Time words", text: "When: a time or day. What time: clock time. How long: duration.", conceptId: "en-mr-qw-words" },
      { label: "Order", text: "Question word + do/does + subject + base verb?", conceptId: "en-mr-qw-order" },
      { label: "No do/does", text: "When the question word is the subject: Who drives the Uppal bus?", conceptId: "en-mr-qw-order" },
      { label: "Timetable", text: "What time, Which, Who, How long, Where: ½ for the question, ½ for the answer.", conceptId: "en-mr-qw-bus" },
      { label: "How long", text: "Kompally: 7:30 a.m. → 8:20 a.m. = 50 minutes.", conceptId: "en-mr-qw-bus" },
    ],
    quickCheck: [
      qc("mrqwords-qc1", "Which question word asks about duration?", ["How long", "When", "What time"], 0, "How long asks about duration: How long does the journey take?"),
      qc("mrqwords-qc2", "Choose the correct question.", ["Where does the Route 1 bus depart from?", "Where the bus departs?", "Where does the Route 1 bus departs from?"], 0, "Question word + do/does + subject + base verb?"),
      qc("mrqwords-qc3", "How long does the Kompally bus take to reach college?", ["50 minutes", "1 hour 20 minutes", "8:20 a.m."], 0, "The Kompally bus departs at 7:30 a.m. and arrives at 8:20 a.m., so the journey takes 50 minutes.", "College bus timetable: Route 1 – Secunderabad: departs 7:15 a.m., arrives at college 8:30 a.m. Route 2 – Kompally: departs 7:30 a.m., arrives 8:20 a.m. Route 3 – Uppal: departs 7:00 a.m., arrives 8:35 a.m."),
    ],
    examTip: "In the timetable question, ½ mark is for the question and ½ for the answer. Use five different question words, and after does put the base verb (does … depart, not departs).",
  },
];

checkTopics(mrqwordsTopics, mrqwordsQuestions);
