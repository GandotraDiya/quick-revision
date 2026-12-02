import type { Question } from "../types";

export const ensentenceQuestions: Question[] = [
  {
    id: "ensentence-f1",
    topicId: "ensentence",
    conceptId: "en-se-svo",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Parts of a sentence (SVO)",
    marks: 2,
    statement: "What are the basic parts of a simple English sentence? Explain the Subject–Verb–Object (SVO) order with one example.",
    answer: [
      {
        kind: "text",
        text: "A simple English sentence has a subject (the doer), a verb (the action) and often an object (the receiver of the action). English normally follows the Subject–Verb–Object (SVO) order. Extra details of time or place usually come at the end.",
      },
      { kind: "bullets", items: ["Priya (S) wrote (V) a report (O) yesterday (time).", "If we change the order (A report wrote Priya), the meaning becomes wrong."] },
    ],
    keywords: ["subject (the doer)", "verb (the action)", "object (the receiver of the action)", "Subject–Verb–Object (SVO)"],
  },
  {
    id: "ensentence-f2",
    topicId: "ensentence",
    conceptId: "en-se-types",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Types of sentences by purpose",
    marks: 2,
    statement: "Name the four types of sentences based on their purpose and give one example of each.",
    answer: [
      {
        kind: "bullets",
        items: [
          "Declarative (statement): gives information and ends with a full stop — The exam starts at ten.",
          "Interrogative (question): asks something and ends with a question mark — Have you submitted the form?",
          "Imperative (command/request): gives an order or request — Please close the door.",
          "Exclamatory: shows strong feeling and ends with an exclamation mark — What a wonderful performance!",
        ],
      },
    ],
    keywords: ["Declarative", "Interrogative", "Imperative", "Exclamatory"],
  },
  {
    id: "ensentence-f3",
    topicId: "ensentence",
    conceptId: "en-se-rearrange",
    code: "F3",
    classification: "F",
    important: true,
    subtopic: "Rearranging phrases",
    marks: 2,
    statement: "Rearrange the following phrases to form meaningful sentences:\na. completed / the students / have / their assignments\nb. every Friday / the coordinator / the report / reviews",
    answer: [
      { kind: "bullets", items: ["(a) The students have completed their assignments.", "Subject (The students) + helping verb (have) + main verb (completed) + object (their assignments)."] },
      { kind: "bullets", items: ["(b) The coordinator reviews the report every Friday.", "Subject (The coordinator) + verb (reviews) + object (the report) + time phrase at the end (every Friday)."] },
      { kind: "note", text: "Each sentence starts with a capital letter and ends with a full stop." },
    ],
    keywords: ["Subject", "helping verb", "main verb", "object", "time phrase at the end"],
  },
  {
    id: "ensentence-a1",
    topicId: "ensentence",
    conceptId: "en-se-order",
    code: "A1",
    classification: "A",
    important: false,
    subtopic: "Ordering sentences into a paragraph",
    marks: 5,
    statement:
      "Rearrange the following sentences in the correct order to form a meaningful paragraph.\n(A) Finally, she submitted the report a day before the deadline.\n(B) Meera was asked to prepare a report on campus recycling.\n(C) Next, she visited the hostels and recorded how much waste they produced.\n(D) First, she met the facilities manager to collect data.\n(E) After that, she organised the data into tables and wrote her findings.",
    answer: [
      {
        kind: "text",
        text: "Concept: A paragraph must follow a logical order. The first sentence introduces the situation, and sequence words (First, Next, After that, Finally) show the order of the remaining actions. Spotting these clues makes jumbled-sentence questions easy.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the opening sentence: it introduces the person or topic and has no sequence word.",
          "Look for sequence words: First → Next → After that → Finally.",
          "Check that pronouns (she) come after the name (Meera) is introduced.",
          "Write the order and read the paragraph to check that it makes sense.",
        ],
      },
      { kind: "text", text: "Example: Correct order: B → D → C → E → A" },
      {
        kind: "text",
        text: "Meera was asked to prepare a report on campus recycling. First, she met the facilities manager to collect data. Next, she visited the hostels and recorded how much waste they produced. After that, she organised the data into tables and wrote her findings. Finally, she submitted the report a day before the deadline.",
      },
    ],
    keywords: ["logical order", "sequence words", "opening sentence", "B → D → C → E → A"],
  },
  {
    id: "ensentence-a2",
    topicId: "ensentence",
    conceptId: "en-se-combine",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Combining sentences",
    marks: 5,
    statement:
      "Combine each pair of sentences into one sentence using the word given in brackets.\n(i) The bus was late. We reached college on time. (although)\n(ii) Ravi studied hard. He passed with distinction. (so)\n(iii) The lab was closed. It was a holiday. (because)\n(iv) She can join the dance club. She can join the music club. (or)\n(v) Anil writes well. He is a good speaker. (and)",
    answer: [
      {
        kind: "text",
        text: "Concept: Joining short sentences with conjunctions makes writing smoother and shows the link between ideas. And adds, or gives a choice, so shows result, because shows reason and although shows contrast.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Read both sentences and find the link between them (reason, result, contrast, choice or addition).",
          "Place the conjunction correctly; although can start the sentence with a comma after the first part.",
          "Remove repeated words so the sentence is not wordy.",
          "Check punctuation: a comma before so, and after an although clause at the start.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(i) Although the bus was late, we reached college on time. (contrast)",
          "(ii) Ravi studied hard, so he passed with distinction. (result)",
          "(iii) The lab was closed because it was a holiday. (reason)",
          "(iv) She can join the dance club or the music club. (choice; repeated words removed)",
          "(v) Anil writes well and is a good speaker. (addition; repeated subject removed)",
        ],
      },
    ],
    keywords: ["And adds", "or gives a choice", "so shows result", "because shows reason", "although shows contrast"],
  },
  {
    id: "ensentence-a3",
    topicId: "ensentence",
    conceptId: "en-se-question",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Forming questions",
    marks: 5,
    statement:
      "Change the following statements into questions as instructed.\n(i) She has finished the assignment. (Yes/No question)\n(ii) The students attend the workshop on Monday. (Yes/No question)\n(iii) Rahul lives in Pune. (Ask about the place using “Where”)\n(iv) The seminar starts at 10 a.m. (Ask about the time using “When”)\n(v) They went to the library. (Yes/No question)",
    answer: [
      {
        kind: "text",
        text: "Concept: To form a question in English, the helping verb comes before the subject. If the statement has no helping verb, we add do/does/did, and the main verb goes back to its base form. Wh- words (where, when) come at the very start.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the helping verb (has, is, can). If there is one, move it before the subject.",
          "If there is no helping verb, use do (plural/I/you), does (he/she/it) or did (past).",
          "Change the main verb to its base form after do/does/did (lives → live, went → go).",
          "For Wh- questions, put the question word first, then the helping verb and subject.",
          "End with a question mark.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(i) Has she finished the assignment?",
          "(ii) Do the students attend the workshop on Monday?",
          "(iii) Where does Rahul live?",
          "(iv) When does the seminar start?",
          "(v) Did they go to the library?",
        ],
      },
    ],
    keywords: ["helping verb", "do/does/did", "base form", "Wh- words", "question mark"],
  },
];
