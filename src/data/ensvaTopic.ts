import type { Topic } from "../types";
import { ensvaQuestions } from "./ensva";
import { checkTopics } from "./ennounsTopic";

const PATTERN = { heading: "Pattern", panel: "Pattern" };
const EXAMPLE = { heading: "Example sentence", panel: "Example" };

export const ensvaTopics: Topic[] = [
  {
    id: "ensva",
    title: "Subject-Verb Agreement",
    summary: "The verb must match its subject in number. Special cases: neither/nor and either/or, each and every, subjects joined by and, collective nouns, -s words, and “of” phrases.",
    counts: { total: 6, foundational: 3, applied: 3, important: 2 },
    concepts: [
      {
        id: "en-sva-basic",
        title: "The basic rule",
        summary: "One person: verb with -s. Many people: no -s.",
        demo: "en-sva-basic",
        definition: {
          term: "Subject-verb agreement",
          text: "Subject-verb agreement means the verb must match its subject in number. A singular subject takes a singular verb, and a plural subject takes a plural verb. In the simple present tense, a singular verb usually ends in -s or -es.",
        },
        memory: [
          "Singular subject → singular verb: The student writes neatly.",
          "Plural subject → plural verb: The students write neatly.",
          "Simple present: the singular verb usually ends in -s or -es.",
        ],
        syntax: "Singular subject + verb-s   → The student writes neatly.\nPlural subject   + verb     → The students write neatly.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Singular vs plural subject",
            headers: ["Subject", "Verb", "Example"],
            rows: [
              ["Singular", "Ends in -s or -es (simple present)", "The student writes neatly."],
              ["Plural", "No -s", "The students write neatly."],
            ],
            memory: "One student writes; many students write.",
          },
        ],
        questionIds: ["ensva-f1"],
        searchTerms: ["subject-verb agreement", "singular", "plural", "writes", "write", "-s -es"],
      },
      {
        id: "en-sva-nearer",
        title: "neither/nor, either/or: the nearer subject",
        summary: "With neither … nor, look at the closest subject.",
        demo: "en-sva-nearer",
        definition: {
          term: "The nearer subject",
          text: "With neither … nor, the verb agrees with the subject nearer to it. Either … or / neither … nor: the verb agrees with the subject nearer to it.",
        },
        memory: [
          "Find the subject just before the verb (the nearer one).",
          "Neither the teacher nor the students were late: students is plural → were.",
          "Neither the students nor the teacher was late: teacher is singular → was.",
          "Either Ravi or his friends have the keys: friends is plural → have.",
          "Neither the teacher nor the students were late. · Neither the students nor the teacher was late.",
        ],
        syntax: "Neither A nor B + verb   → the verb agrees with B\nEither A or B + verb     → the verb agrees with B",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Swap the subjects, the verb follows",
            headers: ["Sentence", "Nearer subject", "Verb"],
            rows: [
              ["Neither the teacher nor the students ___ late.", "students (plural)", "were"],
              ["Neither the students nor the teacher ___ late.", "teacher (singular)", "was"],
              ["Either Ravi or his friends ___ the keys.", "friends (plural)", "have"],
              ["Neither the boys nor the girl ___ absent.", "girl (singular)", "is"],
            ],
            memory: "Look left from the verb: the first subject you meet decides.",
          },
        ],
        questionIds: ["ensva-f2"],
        alsoShowQuestionIds: ["ensva-a1"],
        searchTerms: ["neither nor", "either or", "nearer subject", "were", "was", "have the keys"],
      },
      {
        id: "en-sva-each",
        title: "Each / every and subjects joined by and",
        summary: "Each and every mean one at a time, so use a singular verb.",
        demo: "en-sva-each",
        definition: {
          term: "Each / every and “and”",
          text: "Subjects starting with each or every take a singular verb, even when two nouns are joined by and. Two subjects joined by and (the professor and her assistant) make a plural subject, so the plural verb is used.",
        },
        memory: [
          "Each of the graduate students attends: the real subject is Each (one at a time).",
          "The words of the graduate students do not change this.",
          "The professor and her assistant explain: joined by and → plural.",
          "Every boy and girl was given a certificate: every makes the subject singular.",
          "Every student and teacher was present.",
        ],
        syntax: "Each of + plural noun + singular verb   → Each of the students attends\nA and B + plural verb                   → The professor and her assistant explain\nEvery A and B + singular verb           → Every boy and girl was given",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Which subject is the real one?",
            headers: ["Sentence", "Real subject", "Verb"],
            rows: [
              ["Each of the graduate students ___ a weekly seminar.", "Each (singular)", "attends"],
              ["The professor and her assistant ___ the research topic together.", "The professor and her assistant (plural)", "explain"],
              ["Every boy and girl ___ given a certificate.", "Every … (singular)", "was"],
            ],
            memory: "and adds up to plural, unless each or every comes first.",
          },
        ],
        questionIds: ["ensva-f3"],
        alsoShowQuestionIds: ["ensva-a1"],
        searchTerms: ["each of", "every", "compound subject", "and", "attends", "explain", "real subject"],
      },
      {
        id: "en-sva-special",
        title: "Special subjects: collective nouns and -s words",
        summary: "Team, news and Mathematics count as one, so use is / has.",
        demo: "en-sva-special",
        definition: {
          term: "Special subjects",
          text: "Most sentences follow the simple rule (singular subject → singular verb). However, some subjects look plural but act singular, or the verb depends on the nearer subject. Collective nouns (team, class, committee) acting as one unit take a singular verb. Mathematics ends in -s but is the name of one subject, so it takes a singular verb. news is an uncountable singular noun.",
        },
        memory: [
          "Collective noun as one unit → singular: The team is ready for the final match.",
          "The class is quiet.",
          "Mathematics is my favourite subject. Physics is interesting.",
          "The news is very surprising.",
          "Find the real subject, check which rule applies and choose the verb.",
        ],
        syntax: "The team is ready for the final match.\nMathematics is my favourite subject.\nThe news is very surprising.",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Subjects that look plural or act as one",
            headers: ["Subject", "Why singular", "Example"],
            rows: [
              ["team, class, committee", "Collective noun acting as one unit", "The team is ready for the final match."],
              ["Mathematics, Physics", "Ends in -s but is the name of one subject", "Mathematics is my favourite subject."],
              ["news", "Uncountable singular noun", "The news is very surprising."],
            ],
            memory: "Looks plural, acts singular.",
          },
        ],
        questionIds: ["ensva-a1"],
        alsoShowQuestionIds: ["ensva-f2", "ensva-a2"],
        searchTerms: ["collective noun", "team is", "mathematics is", "news is", "physics", "special rules"],
      },
      {
        id: "en-sva-real",
        title: "Finding the real subject",
        summary: "Skip the “of …” words to find the real subject.",
        demo: "en-sva-real",
        definition: {
          term: "The real subject",
          text: "The verb must agree with the real subject, not with a nearby noun. Phrases such as of items or of my friends sit between the subject and verb and can confuse us. Some nouns, like news, end in -s but are singular.",
        },
        memory: [
          "Ask “who or what?” before the verb to find the real subject.",
          "Ignore phrases starting with of, with or along with.",
          "The list of items is on the table: the subject is list.",
          "One of my friends lives in Hyderabad: the subject is One.",
          "She doesn’t like late submissions: third person singular.",
          "My brother and sister study in Chennai: joined by and → plural.",
        ],
        syntax: "Subject + [of … phrase] + verb\nThe list [of items] is on the table.\nOne [of my friends] lives in Hyderabad.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Real subject vs nearby noun",
            headers: ["Sentence", "Nearby noun", "Real subject", "Verb"],
            rows: [
              ["The list of items ___ on the table.", "items", "list (singular)", "is"],
              ["One of my friends ___ in Hyderabad.", "friends", "One (singular)", "lives"],
              ["Each of the graduate students ___ a weekly seminar.", "students", "Each (singular)", "attends"],
            ],
            memory: "Cover the of-phrase, then choose the verb.",
          },
        ],
        questionIds: ["ensva-a2"],
        searchTerms: ["real subject", "of phrase", "list of items", "one of my friends", "doesn't", "news", "agreement error"],
      },
      {
        id: "en-sva-plural",
        title: "Changing singular to plural",
        summary: "Make the subject plural, and every linked word changes with it.",
        demo: "en-sva-plural",
        definition: {
          term: "Singular to plural",
          text: "When a subject changes from singular to plural, every verb and pronoun linked to it must also change. Singular present-tense verbs ending in -s/-es lose the ending, has becomes have, and he/his become they/their.",
        },
        memory: [
          "Change the subject: The student → The students.",
          "wakes → wake, goes → go, reads → read, has → have, attends → attend, plays → play, writes → write.",
          "he → they, his → their.",
          "Result: 7 verbs and 4 pronouns changed.",
        ],
        syntax: "The student wakes up at six.  →  The students wake up at six.\nHe has breakfast at eight.     →  They have breakfast at eight.\n… writes his notes.            →  … write their notes.",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "What changes",
            headers: ["Singular", "Plural"],
            rows: [
              ["The student", "The students"],
              ["wakes, goes, reads, attends, plays, writes", "wake, go, read, attend, play, write"],
              ["has", "have"],
              ["he", "they"],
              ["his", "their"],
            ],
            memory: "Plural subject: drop the -s from the verb.",
          },
        ],
        questionIds: ["ensva-a3"],
        searchTerms: ["singular to plural", "the students", "wake", "have", "they", "their", "rewrite paragraph"],
      },
    ],
    revision: [
      { label: "Basic rule", text: "The verb matches its subject in number: The student writes; the students write.", conceptId: "en-sva-basic" },
      { label: "Nearer subject", text: "neither … nor / either … or: the verb agrees with the subject nearer to it.", conceptId: "en-sva-nearer" },
      { label: "Each of", text: "Each of the graduate students attends: the real subject is Each.", conceptId: "en-sva-each" },
      { label: "A and B", text: "Two subjects joined by and → plural: The professor and her assistant explain.", conceptId: "en-sva-each" },
      { label: "Every A and B", text: "Every boy and girl was given a certificate: every makes it singular.", conceptId: "en-sva-each" },
      { label: "Collective noun", text: "As one unit → singular: The team is ready.", conceptId: "en-sva-special" },
      { label: "-s words", text: "Mathematics is my favourite subject. The news is very surprising.", conceptId: "en-sva-special" },
      { label: "of-phrases", text: "Ignore of, with, along with: The list of items is on the table.", conceptId: "en-sva-real" },
      { label: "To plural", text: "Verbs lose -s/-es, has → have, he/his → they/their.", conceptId: "en-sva-plural" },
    ],
    quickCheck: [
      {
        id: "ensva-q1",
        prompt: "Neither the teacher nor the students ___ late for the seminar.",
        options: ["was", "were"],
        answer: 1,
        explanation: "The nearer subject is students (plural), so were.",
      },
      {
        id: "ensva-q2",
        prompt: "Mathematics ___ my favourite subject.",
        options: ["is", "are"],
        answer: 0,
        explanation: "Mathematics ends in -s but is the name of one subject.",
      },
      {
        id: "ensva-q3",
        prompt: "Each of the graduate students ___ a weekly seminar.",
        options: ["attend", "attends"],
        answer: 1,
        explanation: "The real subject is Each, which is singular.",
      },
      {
        id: "ensva-q4",
        prompt: "The professor and her assistant ___ the research topic together.",
        options: ["explain", "explains"],
        answer: 0,
        explanation: "Two subjects joined by and make a plural subject.",
      },
      {
        id: "ensva-q5",
        prompt: "Every boy and girl ___ given a certificate.",
        options: ["was", "were"],
        answer: 0,
        explanation: "every makes the subject singular.",
      },
      {
        id: "ensva-q6",
        prompt: "The list of items ___ on the table.",
        options: ["is", "are"],
        answer: 0,
        explanation: "The subject is list (singular), not items.",
      },
      {
        id: "ensva-q7",
        context: "Rewrite this paragraph, changing “The student” to “The students”: The student wakes up at six. He goes to the library and reads for an hour. He has breakfast at eight and then attends classes. In the evening, he plays cricket and writes his notes.",
        prompt: "In this rewrite, how many verbs change?",
        options: ["4", "7", "11"],
        answer: 1,
        explanation: "The 7 verbs wakes, goes, reads, has, attends, plays, writes become wake, go, read, have, attend, play, write. The 4 pronouns (he ×3, his) also change, but they are not verbs.",
      },
    ],
  },
];

checkTopics(ensvaTopics, ensvaQuestions);
