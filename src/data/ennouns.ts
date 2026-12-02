import type { Question } from "../types";

export const ennounsQuestions: Question[] = [
  {
    id: "ennouns-f1",
    topicId: "ennouns",
    conceptId: "en-nn-pronouns",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Types of pronouns",
    marks: 2,
    statement: "What is a pronoun? Name any four types of pronouns with one example each.",
    answer: [
      { kind: "text", text: "A pronoun is a word used in place of a noun so that we do not repeat the noun again and again. Example: Ravi is late because he missed the bus." },
      {
        kind: "bullets",
        items: [
          "Personal pronoun: I, you, he, she, they — She writes neatly.",
          "Possessive pronoun: mine, yours, hers, theirs — This pen is mine.",
          "Reflexive pronoun: myself, herself, themselves — He hurt himself.",
          "Demonstrative pronoun: this, that, these, those — This is my laptop.",
        ],
      },
    ],
    keywords: ["in place of a noun", "Personal pronoun", "Possessive pronoun", "Reflexive pronoun", "Demonstrative pronoun"],
  },
  {
    id: "ennouns-f2",
    topicId: "ennouns",
    conceptId: "en-nn-types",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Types of nouns",
    marks: 3,
    statement: "Define common, proper, collective and abstract nouns. Give one example of each.",
    answer: [
      { kind: "text", text: "A noun is a naming word for a person, place, thing or idea." },
      {
        kind: "bullets",
        items: [
          "Common noun: a general name for any person, place or thing — city, student, book.",
          "Proper noun: the special name of one particular person, place or thing; it always begins with a capital letter — Hyderabad, Priya, Monday.",
          "Collective noun: a name for a group taken as one unit — team, class, committee.",
          "Abstract noun: the name of a quality, feeling or idea that we cannot touch — honesty, happiness, knowledge.",
        ],
      },
      { kind: "text", text: "Tiny example: The team (collective) from Chennai (proper) showed great courage (abstract) in the match (common)." },
    ],
    keywords: ["Common noun", "Proper noun", "Collective noun", "Abstract noun", "capital letter"],
  },
  {
    id: "ennouns-f3",
    topicId: "ennouns",
    conceptId: "en-nn-function",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Word function: noun, verb, adjective",
    marks: 3,
    statement:
      "Identify the function (noun, verb or adjective) of the word in bold in each sentence.\n(i) The light in the lab is too dim.\n(ii) Please light the lamp before the guests arrive.\n(iii) She carried a light bag to college.",
    emphasis: ["light"],
    answer: [
      { kind: "text", text: "The same word can do different jobs in a sentence. Its job depends on its position and use." },
      {
        kind: "bullets",
        items: [
          "(i) Noun — light names a thing and comes after the article the; it is the subject of the sentence.",
          "(ii) Verb — light shows the action of the sentence (to switch on or set fire to the lamp).",
          "(iii) Adjective — light describes the noun bag and means “not heavy”.",
        ],
      },
    ],
    keywords: ["position and use", "Noun", "Verb", "Adjective"],
  },
  {
    id: "ennouns-f4",
    topicId: "ennouns",
    conceptId: "en-nn-function",
    code: "F4",
    classification: "F",
    important: true,
    subtopic: "Same word as noun and verb",
    marks: 2,
    statement:
      "A student wrote this sentence: “The team will record the meeting, and the record will be shared with everyone.” Identify where the word “record” acts as a noun and where it acts as a verb. Then write one new sentence of your own for each use.",
    answer: [
      {
        kind: "bullets",
        items: [
          "In “The team will record the meeting”, record is a verb — it shows the action and comes after the helping verb will.",
          "In “the record will be shared”, record is a noun — it names a thing and comes after the article the.",
          "Noun (my sentence): I keep a record of my daily expenses in a notebook.",
          "Verb (my sentence): The teacher will record our attendance every morning.",
        ],
      },
      { kind: "note", text: "Tip: a noun usually follows a/an/the/my; a verb usually follows the subject or a helping verb." },
    ],
    keywords: ["helping verb will", "article the", "verb", "noun"],
  },
  {
    id: "ennouns-f5",
    topicId: "ennouns",
    conceptId: "en-nn-forms",
    code: "F5",
    classification: "F",
    important: true,
    subtopic: "Pronoun and reflexive pronoun errors",
    marks: 2,
    statement:
      "Read the following sentences carefully. Identify the error(s) and rewrite the sentences correctly:\na. The manager asked the interns to submit his reports by Friday.\nb. Maira explained the presentation topic to the group ourselves.",
    answer: [
      {
        kind: "bullets",
        items: [
          "(a) Error: his. Correct sentence: The manager asked the interns to submit their reports by Friday.",
          "“Their” is correct because the reports belong to the interns, who are many (plural).",
        ],
      },
      {
        kind: "bullets",
        items: [
          "(b) Error: ourselves. Correct sentence: Maira explained the presentation topic to the group herself.",
          "“Herself” refers to Maira, the female singular subject. A reflexive pronoun must match its subject.",
        ],
      },
    ],
    keywords: ["Error: his", "Error: ourselves", "plural", "must match its subject"],
  },
  {
    id: "ennouns-a1",
    topicId: "ennouns",
    conceptId: "en-nn-forms",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Correcting pronoun errors",
    marks: 5,
    statement:
      "Identify the pronoun error in each sentence and rewrite it correctly. Give the reason for each correction.\n(i) Me and Ravi completed the lab report.\n(ii) The teacher gave the books to Priya and I.\n(iii) The company announced it’s new leave policy.\n(iv) The girls prepared the poster by themself.\n(v) This laptop is her’s.",
    answer: [
      {
        kind: "text",
        text: "Concept: A pronoun must be in the correct form for its job: subject form (I, he, they) before the verb, object form (me, him, them) after a verb or preposition, the correct possessive (its, hers) and a reflexive that matches the subject. Pronoun errors are common in exams, and each correct rewrite earns one mark.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Underline the pronoun in the sentence.",
          "Ask what job it does: subject, object, possessive or reflexive.",
          "Check that it matches its noun in number (singular/plural) and gender.",
          "Replace it with the correct form and rewrite the full sentence.",
          "Write a one-line reason.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(i) Ravi and I completed the lab report. — The pronoun is part of the subject, so use I; politely, we name the other person first.",
          "(ii) The teacher gave the books to Priya and me. — After the preposition to, we need the object form me.",
          "(iii) The company announced its new leave policy. — its shows possession; it’s means “it is”.",
          "(iv) The girls prepared the poster by themselves. — The subject girls is plural, so the reflexive is themselves; “themself” is not standard.",
          "(v) This laptop is hers. — Possessive pronouns never take an apostrophe (hers, yours, theirs).",
        ],
      },
      { kind: "text", text: "Result: all five sentences are now grammatically correct." },
    ],
    keywords: ["subject form", "object form", "possessive", "reflexive", "apostrophe"],
  },
  {
    id: "ennouns-a2",
    topicId: "ennouns",
    conceptId: "en-nn-possessive",
    code: "A2",
    classification: "A",
    important: false,
    subtopic: "Possessive adjectives vs pronouns",
    marks: 5,
    statement:
      "Compare possessive adjectives (such as my, your, their) with possessive pronouns (such as mine, yours, theirs). Then choose the correct word in each sentence:\n(i) This notebook is (my / mine).\n(ii) (Their / Theirs) project won the first prize.\n(iii) Is this charger (your / yours)?",
    answer: [
      {
        kind: "text",
        text: "Concept: Both words show ownership, but they work differently. A possessive adjective (my, your, his, her, its, our, their) always comes before a noun: my book. A possessive pronoun (mine, yours, his, hers, ours, theirs) stands alone and replaces the noun: The book is mine. Knowing this difference helps us avoid errors like “This is mine book”.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Look at the word just after the blank.",
          "If a noun follows, use the possessive adjective (my, their, your).",
          "If no noun follows (the blank ends the phrase), use the possessive pronoun (mine, theirs, yours).",
          "Read the full sentence again to check that it sounds correct.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "table",
        headers: ["Possessive adjective", "Possessive pronoun"],
        rows: [
          ["Needs a noun after it", "Stands alone"],
          ["This is my notebook.", "This notebook is mine."],
          ["That is their car.", "That car is theirs."],
        ],
      },
      {
        kind: "bullets",
        items: [
          "(i) This notebook is mine. — No noun follows, so the pronoun is used.",
          "(ii) Their project won the first prize. — The noun project follows, so the adjective is used.",
          "(iii) Is this charger yours? — No noun follows, so the pronoun is used.",
        ],
      },
    ],
    keywords: ["possessive adjective", "possessive pronoun", "before a noun", "stands alone"],
  },
  {
    id: "ennouns-a3",
    topicId: "ennouns",
    conceptId: "en-nn-forms",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Completing a paragraph with pronouns",
    marks: 5,
    statement:
      "Complete the paragraph with suitable pronouns from the box. Use each word once and give a reason for each choice.\nBox: he, him, his, himself, they\n\nArjun joined a coding club last month. (a) ____ attends every session because the sessions help (b) ____ learn quickly. The club members respect (c) ____ ideas, and (d) ____ often ask him to lead group tasks. Arjun prepared the final presentation all by (e) ____.",
    answer: [
      {
        kind: "text",
        text: "Concept: Each pronoun has a fixed job. He is a subject, him is an object, his shows possession, himself is reflexive (the doer and receiver are the same person) and they is a plural subject. Choosing the right form shows that we understand how pronouns replace nouns.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the noun each blank refers to (Arjun or the club members).",
          "Decide if the blank is a subject, an object, a possessive or a reflexive position.",
          "Pick the matching pronoun from the box and tick it off.",
          "Read the completed paragraph to check the flow.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(a) He — subject of the verb attends, referring to Arjun.",
          "(b) him — object after the verb help.",
          "(c) his — shows that the ideas belong to Arjun.",
          "(d) they — plural subject referring to the club members.",
          "(e) himself — reflexive; Arjun did the work alone.",
        ],
      },
      {
        kind: "text",
        text: "Completed paragraph: Arjun joined a coding club last month. He attends every session because the sessions help him learn quickly. The club members respect his ideas, and they often ask him to lead group tasks. Arjun prepared the final presentation all by himself.",
      },
    ],
    keywords: ["subject", "object", "possession", "reflexive", "plural subject"],
  },
];
