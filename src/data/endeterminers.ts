import type { Question } from "../types";

export const endeterminersQuestions: Question[] = [
  {
    id: "endeterminers-f1",
    topicId: "endeterminers",
    conceptId: "en-dt-types",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Types of determiners",
    marks: 2,
    statement: "What are determiners? Name four types of determiners with one example each.",
    answer: [
      { kind: "text", text: "A determiner is a word placed before a noun to show which one, whose or how much/many. Example: the book, my pen, some water." },
      {
        kind: "bullets",
        items: [
          "Articles: a, an, the — an apple",
          "Demonstratives: this, that, these, those — these chairs",
          "Possessives: my, your, her, their — their project",
          "Quantifiers: some, many, much, few, every — many students",
        ],
      },
    ],
    keywords: ["before a noun", "Articles", "Demonstratives", "Possessives", "Quantifiers"],
  },
  {
    id: "endeterminers-f2",
    topicId: "endeterminers",
    conceptId: "en-dt-articles",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Articles a, an, the",
    marks: 2,
    statement:
      "Fill in the blanks with a, an or the.\n(i) Kiran is ____ honest student.\n(ii) She bought ____ new laptop last week.\n(iii) ____ sun rises in the east.\n(iv) ____ laptop she bought is very fast.",
    answer: [
      {
        kind: "bullets",
        items: [
          "(i) an — honest begins with a vowel sound (the “h” is silent).",
          "(ii) a — new begins with a consonant sound, and the laptop is mentioned for the first time.",
          "(iii) The — there is only one sun, so we use the.",
          "(iv) The — the phrase she bought tells us which laptop, so it is a particular one.",
        ],
      },
      { kind: "note", text: "Rule: a/an for any one thing (first mention); the for a specific or unique thing." },
    ],
    keywords: ["vowel sound", "consonant sound", "only one", "particular one"],
  },
  {
    id: "endeterminers-f3",
    topicId: "endeterminers",
    conceptId: "en-dt-much",
    code: "F3",
    classification: "F",
    important: true,
    subtopic: "much/many and some/any",
    marks: 2,
    statement:
      "Complete the passage with the most suitable options from the bracket.\nThe librarian has not received (a) (much / many) funding this term, but she has (b) (some / any) useful information about free online journals.",
    answer: [
      {
        kind: "bullets",
        items: [
          "(a) much — funding is an uncountable noun, so we use much (it is common in negative sentences). Many is used only with countable plural nouns, such as books.",
          "(b) some — this part of the sentence is positive (she has), so we use some. Any is used mainly in negative sentences and questions.",
        ],
      },
      { kind: "text", text: "Completed: The librarian has not received much funding this term, but she has some useful information about free online journals." },
    ],
    keywords: ["uncountable noun", "countable plural nouns", "positive", "negative sentences and questions"],
  },
  {
    id: "endeterminers-a1",
    topicId: "endeterminers",
    conceptId: "en-dt-few",
    code: "A1",
    classification: "A",
    important: false,
    subtopic: "few/a few and little/a little",
    marks: 5,
    statement:
      "Compare few with a few, and little with a little, using examples. Then complete the sentences:\n(i) There is ____ milk left, so we cannot make tea for everyone.\n(ii) I have ____ friends in this city, so I never feel lonely.",
    answer: [
      {
        kind: "text",
        text: "Concept: These quantifiers show a small amount, but they carry different feelings. Few and a few go with countable plural nouns (friends, books). Little and a little go with uncountable nouns (milk, time). Without a, the meaning is negative (almost none, not enough). With a, the meaning is positive (some, enough).",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Check if the noun is countable (few/a few) or uncountable (little/a little).",
          "Check if the sentence sounds negative (not enough) or positive (some, enough).",
          "Negative sense → few / little; positive sense → a few / a little.",
          "Fill in the blank and read the sentence again.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "table",
        headers: ["Word", "Noun type", "Meaning", "Example"],
        rows: [
          ["few", "countable", "almost none", "Few students came, so the class was cancelled."],
          ["a few", "countable", "some", "A few students came, so we started the class."],
          ["little", "uncountable", "almost none", "He has little time to rest."],
          ["a little", "uncountable", "some", "Add a little sugar."],
        ],
      },
      {
        kind: "bullets",
        items: [
          "(i) There is little milk left — milk is uncountable and “cannot make tea” shows a negative sense.",
          "(ii) I have a few friends — friends is countable and “never feel lonely” shows a positive sense.",
        ],
      },
    ],
    keywords: ["countable plural nouns", "uncountable nouns", "negative", "positive"],
  },
  {
    id: "endeterminers-a2",
    topicId: "endeterminers",
    conceptId: "en-dt-count",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Quantifiers in a paragraph",
    marks: 5,
    statement:
      "Complete the paragraph with suitable words from the box. Use each word once and give a reason for each choice.\nBox: much, many, a few, a little, every\n\nThe college fest was a big success. (a) ____ students took part in the events, and (b) ____ department set up a stall. However, there was not (c) ____ time to prepare, so the organisers worked late. Only (d) ____ volunteers were available on the first day, but they finished the work with (e) ____ help from the staff.",
    answer: [
      {
        kind: "text",
        text: "Concept: Quantifiers tell us how many or how much. The choice depends on two things: whether the noun is countable or uncountable, and whether the noun is singular or plural. Many / a few go with countable plurals, much / a little with uncountable nouns, and every with a singular countable noun.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the noun right after each blank.",
          "Decide: countable or uncountable? singular or plural?",
          "Check the meaning of the sentence (large amount, small amount, each one).",
          "Choose the matching word from the box and use each word only once.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(a) Many — students is countable plural, and the fest was a success, so a large number fits.",
          "(b) every — department is singular countable; every means each one.",
          "(c) much — time is uncountable and the sentence is negative (not much).",
          "(d) a few — volunteers is countable plural; only a few means a small number.",
          "(e) a little — help is uncountable; a little means some help.",
        ],
      },
      {
        kind: "text",
        text: "Final paragraph: The college fest was a big success. Many students took part in the events, and every department set up a stall. However, there was not much time to prepare, so the organisers worked late. Only a few volunteers were available on the first day, but they finished the work with a little help from the staff.",
      },
    ],
    keywords: ["countable", "uncountable", "singular", "plural"],
  },
  {
    id: "endeterminers-a3",
    topicId: "endeterminers",
    conceptId: "en-dt-count",
    code: "A3",
    classification: "A",
    important: false,
    subtopic: "Correcting determiner errors",
    marks: 5,
    statement:
      "Identify the error in each sentence and rewrite it correctly with a reason.\n(i) She does not have many money.\n(ii) Every students must carry an ID card.\n(iii) I need an information about the exam.\n(iv) There are less chairs in the hall today.\n(v) Can you give me a few water?",
    answer: [
      {
        kind: "text",
        text: "Concept: Determiner errors happen when the word does not match the noun. Uncountable nouns (money, information, water) cannot take many, a/an, few. Every needs a singular noun, and fewer is used with countable nouns while less is used with uncountable nouns.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "Find the determiner and the noun after it.",
          "Decide if the noun is countable or uncountable, singular or plural.",
          "Replace the wrong determiner (or change the noun) so that they match.",
          "Rewrite the sentence and give a short reason.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "bullets",
        items: [
          "(i) She does not have much money. — money is uncountable, so much, not many.",
          "(ii) Every student must carry an ID card. — every is followed by a singular noun.",
          "(iii) I need some information about the exam. — information is uncountable and cannot take an.",
          "(iv) There are fewer chairs in the hall today. — chairs is countable, so fewer, not less.",
          "(v) Can you give me a little water? — water is uncountable, so a little, not a few.",
        ],
      },
    ],
    keywords: ["uncountable", "singular noun", "fewer", "less"],
  },
];
