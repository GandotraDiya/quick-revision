import type { Question } from "../types";
import { lines, pipes, pipeTable, scheme, why } from "./mreShared";

export const BUS_TIMETABLE = pipeTable(
  "Route | Departure | Arrival at College | Driver\nRoute 1 – Secunderabad | 7:15 a.m. | 8:30 a.m. | Mr Ravi\nRoute 2 – Kompally | 7:30 a.m. | 8:20 a.m. | Mr Suresh\nRoute 3 – Uppal | 7:00 a.m. | 8:35 a.m. | Mr Imran",
);

export const mrqwordsQuestions: Question[] = [
  {
    id: "mrqwords-f1",
    topicId: "mrqwords",
    conceptId: "en-mr-qw-words",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "What each word asks",
    marks: 2,
    statement: "Match each question word with what it asks about.",
    answer: [
      pipes(
        "Question word | Asks about | Example\nWhat | a thing or information | What is your name?\nWhat time | clock time | What time does the bus leave?\nWhere | a place | Where do you live?\nWhen | a time or day | When is the exam?\nWho | a person | Who drives the bus?\nWhose | the owner | Whose bag is this?\nWhich | a choice from a group | Which bus arrives first?\nWhy | a reason | Why are you late?\nHow | the way or condition | How do you travel to college?\nHow many | a number of countable things | How many students came?\nHow long | duration | How long does the journey take?",
      ),
    ],
    keywords: [],
  },
  {
    id: "mrqwords-f2",
    topicId: "mrqwords",
    conceptId: "en-mr-qw-order",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Wh- question word order",
    marks: 1,
    statement: "What is the word order of a Wh- question in the Present Simple?",
    answer: lines(
      "Question word + do/does + subject + base verb?\nWhere does the Route 1 bus depart from? (not “Where the bus departs?”)\nWith “be”, use: Question word + am/is/are + subject? Where is the library?\nWhen the question word is the subject, no do/does is needed: Who drives the Uppal bus?",
    ),
    keywords: ["Question word + do/does + subject + base verb?", "no do/does is needed"],
  },
  {
    id: "mrqwords-a1",
    topicId: "mrqwords",
    conceptId: "en-mr-qw-bus",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Bus timetable questions",
    marks: 5,
    source: "Mid-2 Set 1, Q2",
    statement:
      "Study the college bus timetable below. Frame FIVE questions that a new student might ask about the buses, each beginning with a different question word or phrase (e.g., What time, Which, Who, How long, Where), and write the answer to each question from the table.",
    statementTable: BUS_TIMETABLE,
    answer: [
      ...lines(
        "(1) What time does the Secunderabad bus depart? 7:15 a.m.\n(2) Which bus arrives at college first? Route 2, the Kompally bus.\n(3) Who drives the Uppal bus? Mr Imran.\n(4) How long does the Kompally bus take to reach college? 50 minutes.\n(5) Where does the Route 1 bus depart from? Secunderabad.",
      ),
      scheme("For each pair, award ½ for a correctly framed question and ½ for an accurate answer. The five questions should begin with different question words or phrases. Accept other pairs supported by the timetable, including durations calculated from it."),
      why("(4): Kompally departs at 7:30 a.m. and arrives at 8:20 a.m., so the journey takes 50 minutes."),
    ],
    keywords: ["What time", "Which", "Who", "How long", "Where"],
  },
];

