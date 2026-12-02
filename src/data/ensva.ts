import type { Question } from "../types";

export const ensvaQuestions: Question[] = [
  {
    id: "ensva-f1",
    topicId: "ensva",
    conceptId: "en-sva-basic",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Basic rule of agreement",
    marks: 2,
    statement: "State the basic rule of subject-verb agreement. Give one example each for a singular and a plural subject.",
    answer: [
      {
        kind: "text",
        text: "Subject-verb agreement means the verb must match its subject in number. A singular subject takes a singular verb, and a plural subject takes a plural verb. In the simple present tense, a singular verb usually ends in -s or -es.",
      },
      { kind: "bullets", items: ["Singular: The student writes neatly.", "Plural: The students write neatly."] },
    ],
    keywords: ["match its subject in number", "singular verb", "plural verb", "-s or -es"],
  },
  {
    id: "ensva-f2",
    topicId: "ensva",
    conceptId: "en-sva-nearer",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "neither/nor and -s subjects",
    marks: 2,
    statement:
      "Fill in the blanks with the correct verb from the brackets.\n(i) Neither the teacher nor the students ____ (was / were) late for the seminar.\n(ii) Mathematics ____ (is / are) my favourite subject.",
    answer: [
      {
        kind: "bullets",
        items: [
          "(i) were — with neither … nor, the verb agrees with the subject nearer to it. Here the nearer subject is students (plural), so were.",
          "(ii) is — Mathematics ends in -s but is the name of one subject, so it takes a singular verb.",
        ],
      },
      { kind: "note", text: "Other examples: Physics is interesting. Neither the students nor the teacher was late." },
    ],
    keywords: ["nearer to it", "name of one subject", "singular verb"],
  },
  {
    id: "ensva-f3",
    topicId: "ensva",
    conceptId: "en-sva-each",
    code: "F3",
    classification: "F",
    important: true,
    subtopic: "each of / compound subject",
    marks: 2,
    statement:
      "Fill in each blank with the correct verb given in brackets.\nEach of the graduate students (a) ____ (attend / attends) a weekly seminar. The professor and her assistant (b) ____ (explain / explains) the research topic together.",
    answer: [
      {
        kind: "bullets",
        items: [
          "(a) attends — the real subject is Each (one at a time), which is singular. The words of the graduate students do not change this, so the singular verb attends is used.",
          "(b) explain — two subjects joined by and (the professor and her assistant) make a plural subject, so the plural verb explain is used.",
        ],
      },
      { kind: "text", text: "Completed: Each of the graduate students attends a weekly seminar. The professor and her assistant explain the research topic together." },
    ],
    keywords: ["real subject is Each", "singular", "joined by and", "plural subject"],
  },
  {
    id: "ensva-a1",
    topicId: "ensva",
    conceptId: "en-sva-special",
    code: "A1",
    classification: "A",
    important: false,
    subtopic: "Special agreement rules",
    marks: 5,
    statement:
      "Explain any three special rules of subject-verb agreement with examples. Then use these rules to choose the correct verbs:\n(i) The team (is / are) ready for the final match.\n(ii) Either Ravi or his friends (has / have) the keys.\n(iii) Every boy and girl (was / were) given a certificate.",
    answer: [
      {
        kind: "text",
        text: "Concept: Most sentences follow the simple rule (singular subject → singular verb). However, some subjects look plural but act singular, or the verb depends on the nearer subject. These special rules are tested often in exams.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Collective nouns (team, class, committee) acting as one unit take a singular verb: The class is quiet.",
          "Either … or / neither … nor: the verb agrees with the subject nearer to it: Neither the boys nor the girl is absent.",
          "Each / every: subjects starting with each or every take a singular verb, even when two nouns are joined by and: Every student and teacher was present.",
          "To solve a question, find the real subject, check which rule applies and choose the verb.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(i) The team is ready for the final match. — team acts as one unit (collective noun rule).",
          "(ii) Either Ravi or his friends have the keys. — the nearer subject is friends (plural), so have (either … or rule).",
          "(iii) Every boy and girl was given a certificate. — every makes the subject singular (each/every rule).",
        ],
      },
    ],
    keywords: ["Collective nouns", "nearer to it", "each or every", "real subject"],
  },
  {
    id: "ensva-a2",
    topicId: "ensva",
    conceptId: "en-sva-real",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Correcting agreement errors",
    marks: 5,
    statement:
      "Identify the subject-verb agreement error in each sentence and rewrite it correctly. Give a reason.\n(i) The list of items are on the table.\n(ii) She don’t like late submissions.\n(iii) One of my friends live in Hyderabad.\n(iv) The news are very surprising.\n(v) My brother and sister studies in Chennai.",
    answer: [
      {
        kind: "text",
        text: "Concept: The verb must agree with the real subject, not with a nearby noun. Phrases such as of items or of my friends sit between the subject and verb and can confuse us. Some nouns, like news, end in -s but are singular.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the verb in the sentence.",
          "Ask “who or what?” before the verb to find the real subject.",
          "Ignore phrases starting with of, with or along with.",
          "Decide if the subject is singular or plural and correct the verb.",
          "Rewrite the full sentence.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(i) The list of items is on the table. — the subject is list (singular), not items.",
          "(ii) She doesn’t like late submissions. — she is third person singular, so does not / doesn’t.",
          "(iii) One of my friends lives in Hyderabad. — the subject is One (singular).",
          "(iv) The news is very surprising. — news is an uncountable singular noun.",
          "(v) My brother and sister study in Chennai. — two subjects joined by and need a plural verb.",
        ],
      },
    ],
    keywords: ["real subject", "nearby noun", "of, with or along with", "singular"],
  },
  {
    id: "ensva-a3",
    topicId: "ensva",
    conceptId: "en-sva-plural",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Rewriting singular to plural",
    marks: 5,
    statement:
      "Rewrite the paragraph by changing “The student” to “The students”. Make all the necessary changes in verbs and pronouns.\nThe student wakes up at six. He goes to the library and reads for an hour. He has breakfast at eight and then attends classes. In the evening, he plays cricket and writes his notes.",
    answer: [
      {
        kind: "text",
        text: "Concept: When a subject changes from singular to plural, every verb and pronoun linked to it must also change. Singular present-tense verbs ending in -s/-es lose the ending, has becomes have, and he/his become they/their.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Change the subject: The student → The students.",
          "Change each verb: wakes → wake, goes → go, reads → read, has → have, attends → attend, plays → play, writes → write.",
          "Change the pronouns: he → they, his → their.",
          "Read the paragraph again to check that every verb agrees.",
        ],
      },
      {
        kind: "text",
        text: "Example: The students wake up at six. They go to the library and read for an hour. They have breakfast at eight and then attend classes. In the evening, they play cricket and write their notes.",
      },
      { kind: "text", text: "Result: 7 verbs and 4 pronouns changed, and every verb now agrees with the plural subject." },
    ],
    keywords: ["singular to plural", "lose the ending", "has becomes have", "they/their"],
  },
];
