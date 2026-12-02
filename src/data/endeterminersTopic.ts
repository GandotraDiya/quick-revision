import type { Topic } from "../types";
import { endeterminersQuestions } from "./endeterminers";
import { checkTopics } from "./ennounsTopic";

const PATTERN = { heading: "Pattern", panel: "Pattern" };

export const endeterminersTopics: Topic[] = [
  {
    id: "endeterminers",
    title: "Determiners and Quantifiers",
    summary: "Words placed before a noun: articles, demonstratives, possessives and quantifiers. a/an/the, much/many, some/any, few/a few, little/a little, and how to fix determiner errors.",
    counts: { total: 6, foundational: 3, applied: 3, important: 2 },
    concepts: [
      {
        id: "en-dt-types",
        title: "Types of determiners",
        summary: "A determiner sits before a noun and shows which one, whose, or how much/many.",
        demo: "en-dt-types",
        definition: {
          term: "Determiner",
          text: "A determiner is a word placed before a noun to show which one, whose or how much/many. Example: the book, my pen, some water.",
          syntax: "determiner + noun → the book · my pen · some water",
        },
        memory: [
          "Articles: a, an, the — an apple.",
          "Demonstratives: this, that, these, those — these chairs.",
          "Possessives: my, your, her, their — their project.",
          "Quantifiers: some, many, much, few, every — many students.",
        ],
        syntax: "Determiner + Noun\nan       + apple\nthese    + chairs\ntheir    + project\nmany     + students",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Four types of determiners",
            headers: ["Type", "Words", "Example", "Shows"],
            rows: [
              ["Articles", "a, an, the", "an apple", "Which one"],
              ["Demonstratives", "this, that, these, those", "these chairs", "Which one (pointing)"],
              ["Possessives", "my, your, her, their", "their project", "Whose"],
              ["Quantifiers", "some, many, much, few, every", "many students", "How much / how many"],
            ],
            memory: "Which one, whose, how much/many — always before a noun.",
          },
        ],
        questionIds: ["endeterminers-f1"],
        searchTerms: ["determiner", "article", "demonstrative", "possessive", "quantifier", "before a noun"],
      },
      {
        id: "en-dt-articles",
        title: "Articles a, an, the",
        summary: "a/an for any one thing mentioned for the first time (an before a vowel sound); the for a specific or unique thing.",
        demo: "en-dt-articles",
        definition: {
          term: "Articles",
          text: "Rule: a/an for any one thing (first mention); the for a specific or unique thing.",
          syntax: "an honest student · a new laptop · the sun · the laptop she bought",
        },
        memory: [
          "an before a vowel sound: honest begins with a vowel sound (the “h” is silent).",
          "a before a consonant sound: a new laptop (first mention).",
          "the for something unique: there is only one sun.",
          "the for a particular thing: the phrase she bought tells us which laptop.",
        ],
        syntax: "a / an + noun  → any one thing, first mention\nthe + noun     → a specific or unique thing",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "a, an or the",
            headers: ["Article", "When", "Example"],
            rows: [
              ["a", "Any one thing; next word begins with a consonant sound", "She bought a new laptop last week."],
              ["an", "Any one thing; next word begins with a vowel sound", "Kiran is an honest student."],
              ["the", "A specific or unique thing", "The sun rises in the east. The laptop she bought is very fast."],
            ],
            memory: "Listen to the sound, not the letter: an honest, a new.",
          },
        ],
        questionIds: ["endeterminers-f2"],
        searchTerms: ["article", "a an the", "vowel sound", "consonant sound", "honest", "first mention", "unique"],
      },
      {
        id: "en-dt-much",
        title: "much/many and some/any",
        summary: "much with uncountable nouns, many with countable plurals. some in positive sentences, any mainly in negatives and questions.",
        demo: "en-dt-much",
        definition: {
          term: "much / many, some / any",
          text: "much goes with an uncountable noun (it is common in negative sentences). Many is used only with countable plural nouns, such as books. Some is used in positive sentences; any is used mainly in negative sentences and questions.",
        },
        memory: [
          "funding is uncountable → much funding.",
          "books is countable plural → many books.",
          "Positive part (she has) → some useful information.",
          "any → mainly negative sentences and questions.",
        ],
        syntax: "much + uncountable noun        → not much funding\nmany + countable plural noun   → many books\nsome → positive · any → negative / question",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "much vs many, some vs any",
            headers: ["Word", "Use with", "Example"],
            rows: [
              ["much", "Uncountable nouns; common in negative sentences", "The librarian has not received much funding this term."],
              ["many", "Countable plural nouns only", "many books"],
              ["some", "Positive sentences", "She has some useful information."],
              ["any", "Mainly negative sentences and questions", "—"],
            ],
            memory: "Count it? many. Can’t count it? much.",
          },
        ],
        questionIds: ["endeterminers-f3"],
        searchTerms: ["much", "many", "some", "any", "funding", "uncountable", "countable plural"],
      },
      {
        id: "en-dt-few",
        title: "few/a few and little/a little",
        summary: "few/a few with countable plurals, little/a little with uncountables. Without a the meaning is negative; with a it is positive.",
        demo: "en-dt-few",
        definition: {
          term: "few / a few, little / a little",
          text: "These quantifiers show a small amount, but they carry different feelings. Few and a few go with countable plural nouns (friends, books). Little and a little go with uncountable nouns (milk, time). Without a, the meaning is negative (almost none, not enough). With a, the meaning is positive (some, enough).",
        },
        memory: [
          "Countable → few / a few. Uncountable → little / a little.",
          "Negative sense → few / little (almost none, not enough).",
          "Positive sense → a few / a little (some, enough).",
          "There is little milk left (cannot make tea → negative).",
          "I have a few friends (never feel lonely → positive).",
        ],
        syntax: "few / little       → almost none (negative)\na few / a little   → some (positive)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "few, a few, little, a little",
            headers: ["Word", "Noun type", "Meaning", "Example"],
            rows: [
              ["few", "countable", "almost none", "Few students came, so the class was cancelled."],
              ["a few", "countable", "some", "A few students came, so we started the class."],
              ["little", "uncountable", "almost none", "He has little time to rest."],
              ["a little", "uncountable", "some", "Add a little sugar."],
            ],
            memory: "Add a → add hope.",
          },
        ],
        questionIds: ["endeterminers-a1"],
        searchTerms: ["few", "a few", "little", "a little", "almost none", "milk", "friends"],
      },
      {
        id: "en-dt-count",
        title: "Countable vs uncountable nouns and determiner errors",
        summary: "Match the determiner to the noun: countable or uncountable, singular or plural.",
        demo: "en-dt-count",
        definition: {
          term: "Matching determiners",
          text: "Quantifiers tell us how many or how much. Many / a few go with countable plurals, much / a little with uncountable nouns, and every with a singular countable noun. Uncountable nouns (money, information, water) cannot take many, a/an, few. Fewer is used with countable nouns while less is used with uncountable nouns.",
        },
        memory: [
          "Find the noun right after the determiner.",
          "Countable plural → many, a few, fewer.",
          "Uncountable → much, a little, less, some.",
          "Singular countable → every: Every student must carry an ID card.",
          "money, information, water are uncountable: much money, some information, a little water.",
        ],
        syntax: "every + singular noun   → Every student\nmany / a few / fewer    + countable plural\nmuch / a little / less  + uncountable",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Which determiner fits which noun",
            headers: ["Noun", "Type", "Right", "Wrong"],
            rows: [
              ["students, volunteers, chairs", "Countable plural", "many, a few, fewer", "much, a little, less"],
              ["time, help, money, water, information", "Uncountable", "much, a little, less, some", "many, a few, a/an"],
              ["department, student", "Singular countable", "every", "every + plural"],
            ],
            memory: "Find the noun, check count and number, then pick.",
          },
        ],
        questionIds: ["endeterminers-a2", "endeterminers-a3"],
        searchTerms: ["countable", "uncountable", "every", "fewer", "less", "college fest", "determiner error", "information"],
      },
    ],
    revision: [
      { label: "Determiner", text: "A word before a noun showing which one, whose or how much/many: the book, my pen, some water.", conceptId: "en-dt-types" },
      { label: "Four types", text: "Articles (an apple), demonstratives (these chairs), possessives (their project), quantifiers (many students).", conceptId: "en-dt-types" },
      { label: "a / an", text: "By sound: an honest student (silent h), a new laptop.", conceptId: "en-dt-articles" },
      { label: "the", text: "Specific or unique: the sun; the laptop she bought.", conceptId: "en-dt-articles" },
      { label: "much / many", text: "much + uncountable (funding); many + countable plural (books).", conceptId: "en-dt-much" },
      { label: "some / any", text: "some in positive sentences; any mainly in negatives and questions.", conceptId: "en-dt-much" },
      { label: "a few / few", text: "Without a → negative (almost none); with a → positive (some).", conceptId: "en-dt-few" },
      { label: "every", text: "Takes a singular noun: Every student must carry an ID card.", conceptId: "en-dt-count" },
      { label: "fewer / less", text: "fewer + countable (chairs); less + uncountable.", conceptId: "en-dt-count" },
    ],
    quickCheck: [
      {
        id: "endeterminers-q1",
        prompt: "Kiran is ___ honest student.",
        options: ["a", "an", "the"],
        answer: 1,
        explanation: "honest begins with a vowel sound (the “h” is silent).",
      },
      {
        id: "endeterminers-q2",
        prompt: "___ sun rises in the east.",
        options: ["A", "An", "The"],
        answer: 2,
        explanation: "There is only one sun, so we use the.",
      },
      {
        id: "endeterminers-q3",
        prompt: "The librarian has not received ___ funding.",
        options: ["much", "many"],
        answer: 0,
        explanation: "funding is an uncountable noun, so we use much.",
      },
      {
        id: "endeterminers-q4",
        prompt: "There is ___ milk left, so we cannot make tea for everyone.",
        options: ["little", "a little", "a few"],
        answer: 0,
        explanation: "milk is uncountable and “cannot make tea” shows a negative sense.",
      },
      {
        id: "endeterminers-q5",
        prompt: "Which is correct?",
        options: ["Every students must carry an ID card.", "Every student must carry an ID card."],
        answer: 1,
        explanation: "every is followed by a singular noun.",
      },
      {
        id: "endeterminers-q6",
        prompt: "There are ___ chairs in the hall today.",
        options: ["less", "fewer"],
        answer: 1,
        explanation: "chairs is countable, so fewer, not less.",
      },
      {
        id: "endeterminers-q7",
        prompt: "their in “their project” is a…",
        options: ["Possessive", "Demonstrative", "Article"],
        answer: 0,
        explanation: "Possessives: my, your, her, their — their project.",
      },
    ],
  },
];

checkTopics(endeterminersTopics, endeterminersQuestions);
