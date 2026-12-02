import type { Question, Topic } from "../types";
import { ennounsQuestions } from "./ennouns";

export function checkTopics(topics: Topic[], questions: Question[]) {
  const questionById: Record<string, Question> = Object.fromEntries(questions.map((question) => [question.id, question]));
  for (const topic of topics) {
    const seen = new Set<string>();
    for (const concept of topic.concepts) {
      for (const id of concept.questionIds) {
        const question = questionById[id];
        if (!question) throw new Error(`Missing question ${id}`);
        if (question.conceptId !== concept.id) throw new Error(`${id} is listed on ${concept.id} but belongs to ${question.conceptId}`);
        seen.add(id);
      }
      for (const id of concept.alsoShowQuestionIds ?? []) {
        if (!questionById[id]) throw new Error(`Missing related question ${id}`);
      }
    }
    const own = questions.filter((item) => item.topicId === topic.id);
    for (const question of own) {
      if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
    }
    const counts = {
      total: own.length,
      foundational: own.filter((item) => item.classification === "F").length,
      applied: own.filter((item) => item.classification === "A").length,
      important: own.filter((item) => item.important).length,
    };
    if (JSON.stringify(counts) !== JSON.stringify(topic.counts)) throw new Error(`${topic.id} counts do not match its questions`);
  }
}

const PATTERN = { heading: "Pattern", panel: "Pattern" };
const EXAMPLE = { heading: "Example sentence", panel: "Example" };

export const ennounsTopics: Topic[] = [
  {
    id: "ennouns",
    title: "Nouns, Pronouns and Word Functions",
    summary: "The four types of nouns, the types and forms of pronouns, possessive adjectives vs possessive pronouns, and how one word can be a noun, a verb or an adjective.",
    counts: { total: 8, foundational: 5, applied: 3, important: 3 },
    concepts: [
      {
        id: "en-nn-types",
        title: "Types of nouns",
        summary: "A noun is a naming word. Common, proper, collective and abstract nouns name different kinds of things.",
        demo: "en-nn-types",
        definition: {
          term: "Noun",
          text: "A noun is a naming word for a person, place, thing or idea.",
          syntax: "The team (collective) from Chennai (proper) showed great courage (abstract) in the match (common).",
        },
        memory: [
          "Common noun: a general name for any person, place or thing — city, student, book.",
          "Proper noun: the special name of one particular person, place or thing; always begins with a capital letter — Hyderabad, Priya, Monday.",
          "Collective noun: a name for a group taken as one unit — team, class, committee.",
          "Abstract noun: a quality, feeling or idea that we cannot touch — honesty, happiness, knowledge.",
        ],
        syntax: "The team      → collective\nfrom Chennai  → proper\ngreat courage → abstract\nin the match  → common",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "The four types of nouns",
            headers: ["Type", "What it names", "Examples"],
            rows: [
              ["Common noun", "A general name for any person, place or thing", "city, student, book"],
              ["Proper noun", "The special name of one particular person, place or thing; it always begins with a capital letter", "Hyderabad, Priya, Monday"],
              ["Collective noun", "A name for a group taken as one unit", "team, class, committee"],
              ["Abstract noun", "The name of a quality, feeling or idea that we cannot touch", "honesty, happiness, knowledge"],
            ],
            memory: "Any one (common), one special name (proper), a group (collective), cannot touch (abstract).",
          },
        ],
        questionIds: ["ennouns-f2"],
        searchTerms: ["noun", "common noun", "proper noun", "collective noun", "abstract noun", "naming word", "capital letter"],
      },
      {
        id: "en-nn-pronouns",
        title: "Pronouns and their types",
        summary: "A pronoun replaces a noun so we do not repeat it. Personal, possessive, reflexive and demonstrative are four types.",
        demo: "en-nn-pronouns",
        definition: {
          term: "Pronoun",
          text: "A pronoun is a word used in place of a noun so that we do not repeat the noun again and again.",
          syntax: "Ravi is late because he missed the bus.",
        },
        memory: [
          "Personal pronoun: I, you, he, she, they — She writes neatly.",
          "Possessive pronoun: mine, yours, hers, theirs — This pen is mine.",
          "Reflexive pronoun: myself, herself, themselves — He hurt himself.",
          "Demonstrative pronoun: this, that, these, those — This is my laptop.",
        ],
        syntax: "Ravi is late because Ravi missed the bus.   ✕ repeats the noun\nRavi is late because he missed the bus.     ✓ he replaces Ravi",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Four types of pronouns",
            headers: ["Type", "Words", "Example"],
            rows: [
              ["Personal", "I, you, he, she, they", "She writes neatly."],
              ["Possessive", "mine, yours, hers, theirs", "This pen is mine."],
              ["Reflexive", "myself, herself, themselves", "He hurt himself."],
              ["Demonstrative", "this, that, these, those", "This is my laptop."],
            ],
            memory: "Person, owner, self, pointing.",
          },
        ],
        questionIds: ["ennouns-f1"],
        searchTerms: ["pronoun", "personal pronoun", "possessive pronoun", "reflexive pronoun", "demonstrative pronoun", "in place of a noun"],
      },
      {
        id: "en-nn-function",
        title: "Word function: noun, verb or adjective",
        summary: "The same word can do different jobs. Its position in the sentence tells you whether it is a noun, a verb or an adjective.",
        demo: "en-nn-function",
        definition: {
          term: "Word function",
          text: "The same word can do different jobs in a sentence. Its job depends on its position and use.",
          syntax: "the + light → noun · Please light → verb · a light bag → adjective",
        },
        memory: [
          "Noun: names a thing; comes after an article such as the — The light in the lab is too dim.",
          "Verb: shows the action — Please light the lamp.",
          "Adjective: describes a noun — a light bag (light = “not heavy”).",
          "A noun usually follows a/an/the/my; a verb usually follows the subject or a helping verb.",
          "The team will record the meeting (verb, after will) … the record will be shared (noun, after the).",
        ],
        syntax: "a / an / the / my + WORD        → noun\nsubject or helping verb + WORD → verb\nWORD + noun                    → adjective",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "One word, three jobs",
            headers: ["Sentence", "Job", "Clue"],
            rows: [
              ["The light in the lab is too dim.", "Noun", "Comes after the article the; names a thing"],
              ["Please light the lamp before the guests arrive.", "Verb", "Shows the action"],
              ["She carried a light bag to college.", "Adjective", "Describes the noun bag"],
              ["The team will record the meeting.", "Verb", "Comes after the helping verb will"],
              ["The record will be shared with everyone.", "Noun", "Comes after the article the"],
            ],
            memory: "After the → noun. After will → verb. Before a noun → adjective.",
          },
        ],
        questionIds: ["ennouns-f3", "ennouns-f4"],
        searchTerms: ["word function", "light", "record", "noun or verb", "adjective", "helping verb", "article"],
      },
      {
        id: "en-nn-forms",
        title: "Pronoun forms: subject, object, possessive, reflexive",
        summary: "Use the subject form before the verb, the object form after a verb or preposition, a possessive with no apostrophe, and a reflexive that matches the subject.",
        demo: "en-nn-forms",
        definition: {
          term: "Pronoun form",
          text: "A pronoun must be in the correct form for its job: subject form (I, he, they) before the verb, object form (me, him, them) after a verb or preposition, the correct possessive (its, hers) and a reflexive that matches the subject.",
        },
        memory: [
          "Subject form before the verb: Ravi and I completed the lab report.",
          "Object form after a verb or preposition: to Priya and me.",
          "its shows possession; it’s means “it is”.",
          "Possessive pronouns never take an apostrophe (hers, yours, theirs).",
          "A reflexive pronoun must match its subject: The girls … themselves; Maira … herself.",
          "The interns … their reports: the pronoun matches the noun in number (plural).",
        ],
        syntax: "Subject:    He attends every session.\nObject:     The sessions help him learn.\nPossessive: The members respect his ideas.\nReflexive:  Arjun prepared it all by himself.\nPlural:     They often ask him to lead.",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Pronoun jobs",
            headers: ["Job", "Forms", "Where it goes"],
            rows: [
              ["Subject", "I, he, they", "Before the verb"],
              ["Object", "me, him, them", "After a verb or preposition"],
              ["Possessive", "its, hers, his", "Shows who owns something; no apostrophe"],
              ["Reflexive", "himself, herself, themselves", "The doer and receiver are the same person; matches the subject"],
            ],
            memory: "Before the verb: I. After to: me. Owner: its/hers. Same person: -self/-selves.",
          },
        ],
        questionIds: ["ennouns-a1", "ennouns-f5", "ennouns-a3"],
        searchTerms: ["subject form", "object form", "reflexive", "its", "it's", "hers", "themselves", "pronoun error", "arjun"],
      },
      {
        id: "en-nn-possessive",
        title: "Possessive adjectives vs possessive pronouns",
        summary: "my, your, their come before a noun. mine, yours, theirs stand alone. Look at the word after the blank.",
        demo: "en-nn-possessive",
        definition: {
          term: "Possessive adjective / pronoun",
          text: "A possessive adjective (my, your, his, her, its, our, their) always comes before a noun: my book. A possessive pronoun (mine, yours, his, hers, ours, theirs) stands alone and replaces the noun: The book is mine.",
        },
        memory: [
          "Both show ownership, but they work differently.",
          "If a noun follows, use the possessive adjective (my, their, your).",
          "If no noun follows, use the possessive pronoun (mine, theirs, yours).",
          "Avoid errors like “This is mine book”.",
        ],
        syntax: "my / your / their + noun    → This is my notebook.\nmine / yours / theirs (alone) → This notebook is mine.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Possessive adjective vs possessive pronoun",
            headers: ["Possessive adjective", "Possessive pronoun"],
            rows: [
              ["Needs a noun after it", "Stands alone"],
              ["This is my notebook.", "This notebook is mine."],
              ["That is their car.", "That car is theirs."],
            ],
            memory: "Noun after → my/their/your. Nothing after → mine/theirs/yours.",
          },
        ],
        questionIds: ["ennouns-a2"],
        searchTerms: ["possessive adjective", "possessive pronoun", "my mine", "their theirs", "your yours", "ownership"],
      },
    ],
    revision: [
      { label: "Noun", text: "A naming word for a person, place, thing or idea.", conceptId: "en-nn-types" },
      { label: "Four nouns", text: "Common (city), proper (Hyderabad, capital letter), collective (team), abstract (honesty).", conceptId: "en-nn-types" },
      { label: "Pronoun", text: "Used in place of a noun so we do not repeat it: Ravi is late because he missed the bus.", conceptId: "en-nn-pronouns" },
      { label: "Pronoun types", text: "Personal (she), possessive (mine), reflexive (himself), demonstrative (this).", conceptId: "en-nn-pronouns" },
      { label: "Word function", text: "After the → noun; after will or the subject → verb; before a noun → adjective.", conceptId: "en-nn-function" },
      { label: "Subject / object", text: "I before the verb; me after a verb or preposition: Priya and me.", conceptId: "en-nn-forms" },
      { label: "its / it’s", text: "its shows possession; it’s means “it is”. hers, yours, theirs never take an apostrophe.", conceptId: "en-nn-forms" },
      { label: "Reflexive", text: "Must match its subject: The girls … themselves; Maira … herself.", conceptId: "en-nn-forms" },
      { label: "my / mine", text: "Noun after → my, their, your. No noun after → mine, theirs, yours.", conceptId: "en-nn-possessive" },
    ],
    quickCheck: [
      {
        id: "ennouns-q1",
        prompt: "In “The team from Chennai showed great courage”, courage is a…",
        options: ["Common noun", "Proper noun", "Collective noun", "Abstract noun"],
        answer: 3,
        explanation: "Courage is a quality we cannot touch, so it is an abstract noun.",
      },
      {
        id: "ennouns-q2",
        prompt: "Which is a collective noun?",
        options: ["Monday", "committee", "honesty", "book"],
        answer: 1,
        explanation: "A collective noun names a group taken as one unit: team, class, committee.",
      },
      {
        id: "ennouns-q3",
        prompt: "“Please light the lamp.” Here light is a…",
        options: ["Noun", "Verb", "Adjective"],
        answer: 1,
        explanation: "light shows the action of the sentence, so it is a verb.",
      },
      {
        id: "ennouns-q4",
        prompt: "Choose the correct sentence.",
        options: ["The teacher gave the books to Priya and I.", "The teacher gave the books to Priya and me."],
        answer: 1,
        explanation: "After the preposition to, we need the object form me.",
      },
      {
        id: "ennouns-q5",
        prompt: "The company announced ___ new leave policy.",
        options: ["it’s", "its", "its’"],
        answer: 1,
        explanation: "its shows possession; it’s means “it is”.",
      },
      {
        id: "ennouns-q6",
        prompt: "This laptop is ___.",
        options: ["her’s", "hers", "her"],
        answer: 1,
        explanation: "Possessive pronouns never take an apostrophe, and no noun follows the blank.",
      },
      {
        id: "ennouns-q7",
        prompt: "(Their / Theirs) project won the first prize.",
        options: ["Their", "Theirs"],
        answer: 0,
        explanation: "The noun project follows, so the possessive adjective Their is used.",
      },
      {
        id: "ennouns-q8",
        prompt: "Maira explained the topic to the group ___.",
        options: ["ourselves", "herself", "themself"],
        answer: 1,
        explanation: "A reflexive pronoun must match its subject: Maira is female and singular.",
      },
    ],
  },
];

checkTopics(ennounsTopics, ennounsQuestions);
