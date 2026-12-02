import type { Question, Topic } from "../types";
import { pylogicQuestions } from "./pylogic";

const EXAMPLE = { heading: "Example", panel: "Python" };
const PROGRAM = { heading: "Program", panel: "Python" };

const TRUTH_AND_OR = {
  title: "Truth table for and and or",
  headers: ["a, b", "a and b", "a or b"],
  rows: [
    ["True, True", "True", "True"],
    ["True, False", "False", "True"],
    ["False, True", "False", "True"],
    ["False, False", "False", "False"],
  ],
  memory: "and needs both True. or needs at least one True.",
};

export const pylogicTopics: Topic[] = [
  {
    id: "pylogic",
    title: "Logical Operators",
    summary: "How and, or and not combine True and False, the order Python uses (not, then and, then or), and how brackets change a rule.",
    counts: { total: 6, foundational: 3, applied: 3, important: 2 },
    concepts: [
      {
        id: "py-lg-and",
        title: "The and operator",
        summary: "and gives True only when both sides are True.",
        demo: "py-lg-and",
        definition: {
          term: "and",
          text: "The and operator returns True only when both conditions are True.",
          syntax: "True and True → True     True and False → False",
        },
        memory: ["and returns True only when both conditions are True.", "and gives True only when both values are True.", "True and False is False.", "and is used to join two conditions, such as a range check."],
        syntax: "print(True and True)\nprint(True and False)\n\n# Output\n# True\n# False",
        syntaxLabel: EXAMPLE,
        comparisons: [TRUTH_AND_OR],
        questionIds: [],
        alsoShowQuestionIds: ["pylogic-a1"],
        searchTerms: ["and", "both", "logical and"],
      },
      {
        id: "py-lg-or",
        title: "The or operator",
        summary: "or gives True if at least one side is True. It is False only when both are False.",
        demo: "py-lg-or",
        definition: {
          term: "or",
          text: "The logical OR operator (or) combines two Boolean values or conditions. It returns True if at least one of the two values is True. It returns False only when both values are False.",
          syntax: "True or False → True     False or False → False",
        },
        memory: ["or combines two Boolean values or conditions.", "It returns True if at least one value is True.", "It returns False only when both values are False.", "True or False gives True; False or False gives False."],
        syntax: "print(True or False)\nprint(False or False)\n\n# Output\n# True\n# False",
        syntaxLabel: EXAMPLE,
        comparisons: [TRUTH_AND_OR],
        questionIds: ["pylogic-f1"],
        searchTerms: ["or", "at least one", "logical or"],
      },
      {
        id: "py-lg-not",
        title: "The not operator",
        summary: "not reverses one value: True becomes False and False becomes True.",
        demo: "py-lg-not",
        definition: {
          term: "not",
          text: "The not operator reverses a Boolean value: True becomes False and False becomes True. It works on a single value or condition.",
          syntax: "not True → False     not False → True",
        },
        memory: ["not reverses a Boolean value.", "True becomes False and False becomes True.", "It works on a single value or condition.", "print(not (5 > 3)) displays False, because 5 > 3 is True."],
        syntax: "print(not (5 > 3))\n\n# Output\n# False",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Truth table for not",
            headers: ["a", "not a"],
            rows: [
              ["True", "False"],
              ["False", "True"],
            ],
            memory: "not flips the value.",
          },
        ],
        questionIds: ["pylogic-f2"],
        searchTerms: ["not", "reverse", "logical not"],
      },
      {
        id: "py-lg-order",
        title: "Order of evaluation: not, and, or",
        summary: "Brackets first, then comparisons, then not, then and, then or.",
        demo: "py-lg-order",
        definition: {
          term: "Order of evaluation",
          text: "In a combined expression, Python first works out the relational comparisons, then applies the logical operators in this order: not first, then and, then or. Brackets are always evaluated first.",
          syntax: "( )  →  comparisons  →  not  →  and  →  or",
        },
        memory: [
          "Brackets are always evaluated first.",
          "Then the relational comparisons.",
          "Then not, then and, then or.",
          "not False and True: not False is True; True and True is True.",
          "(a) (5 > 3) and (2 > 4) or not (10 == 10) gives False; (b) not (4 < 2) or 3 == 4 and 1 < 2 gives True.",
        ],
        syntax: "print(True and False)\nprint(False or True)\nprint(not False and True)\n\n# Output\n# False\n# True\n# True",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Steps for (a) (5 > 3) and (2 > 4) or not (10 == 10)",
            headers: ["Stage", "Expression"],
            rows: [
              ["Comparisons", "True and False or not True"],
              ["not", "True and False or False"],
              ["and", "False or False"],
              ["or", "False"],
            ],
            memory: "Compare, then not, then and, then or.",
          },
        ],
        questionIds: ["pylogic-f3", "pylogic-a2"],
        searchTerms: ["order", "precedence", "not and or", "combined", "evaluate"],
      },
      {
        id: "py-lg-range",
        title: "Range check with and",
        summary: "age >= 18 and age <= 60 is True only when both limits are met.",
        demo: "py-lg-range",
        definition: {
          term: "Range check",
          text: "To check whether a value lies in a range, we join two relational conditions with and: the value must be at least the lower limit and at most the upper limit.",
          syntax: "age >= 18 and age <= 60",
        },
        memory: [
          "First condition: age >= 18 (18 is included).",
          "Second condition: age <= 60 (60 is included).",
          "Join them with and.",
          "25: True and True = True.",
          "65: True and False = False.",
        ],
        syntax: "age = int(input())      # user types 25\neligible = age >= 18 and age <= 60\nprint(eligible)",
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Ages 25 and 65",
            headers: ["Age", "age >= 18", "age <= 60", "Result"],
            rows: [
              ["25", "True", "True", "True"],
              ["65", "True", "False", "False"],
            ],
            memory: "Both limits must be met.",
          },
        ],
        questionIds: ["pylogic-a1"],
        searchTerms: ["range", "age", "between", "18", "60", "eligible"],
      },
      {
        id: "py-lg-library",
        title: "Combining and/or with brackets: the library rule",
        summary: "has_id and (fee_paid or scholarship). The brackets make the or part go first.",
        demo: "py-lg-library",
        definition: {
          term: "Brackets with and/or",
          text: 'When a rule has both and and or, brackets are used to group the or part, because Python evaluates and before or. A relational check such as input() == "yes" turns a typed answer into a Boolean value.',
          syntax: "has_id and (fee_paid or scholarship)",
        },
        memory: [
          "The rule: has_id and (fee_paid or scholarship).",
          "The brackets make sure the or part is checked first.",
          "Without brackets it is read as (has_id and fee_paid) or scholarship.",
          "That wrongly lets a scholarship student without an ID card enter.",
          'input() == "yes" turns a typed answer into True or False.',
        ],
        syntax:
          'has_id = input() == "yes"         # user types yes\nfee_paid = input() == "yes"       # user types no\nscholarship = input() == "yes"    # user types yes\nallowed = has_id and (fee_paid or scholarship)\nprint("Entry allowed:", allowed)',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "With and without brackets (no ID card, no fee, scholarship)",
            headers: ["Expression", "How Python reads it", "Result"],
            rows: [
              ["has_id and (fee_paid or scholarship)", "False and (False or True)", "False: entry refused (correct)"],
              ["has_id and fee_paid or scholarship", "(False and False) or True", "True: entry allowed (wrong)"],
            ],
            memory: "Group the or part with brackets.",
          },
        ],
        questionIds: ["pylogic-a3"],
        searchTerms: ["library", "id card", "scholarship", "fee", "brackets", "entry allowed"],
      },
    ],
    revision: [
      { label: "and", text: "True only when both sides are True.", conceptId: "py-lg-and" },
      { label: "or", text: "True if at least one side is True; False only when both are False.", conceptId: "py-lg-or" },
      { label: "not", text: "Reverses one value. not (5 > 3) is False.", conceptId: "py-lg-not" },
      { label: "Order", text: "Brackets, comparisons, not, and, or. not False and True is True.", conceptId: "py-lg-order" },
      { label: "Range", text: "age >= 18 and age <= 60: 25 → True, 65 → False.", conceptId: "py-lg-range" },
      { label: "Library", text: "has_id and (fee_paid or scholarship). Without brackets, a scholarship student with no ID wrongly enters.", conceptId: "py-lg-library" },
    ],
    quickCheck: [
      { id: "pylogic-q1", prompt: "What does print(True and False) display?", options: ["True", "False"], answer: 1, explanation: "and gives True only when both values are True." },
      { id: "pylogic-q2", prompt: "When does or return False?", options: ["When one value is False", "Only when both values are False", "Never", "When both are True"], answer: 1, explanation: "or returns False only when both values are False." },
      { id: "pylogic-q3", prompt: "What does print(not (5 > 3)) display?", options: ["True", "False", "5", "Error"], answer: 1, explanation: "5 > 3 is True and not reverses it." },
      { id: "pylogic-q4", prompt: "Which is applied first?", options: ["or", "and", "not", "They are applied left to right"], answer: 2, explanation: "not first, then and, then or." },
      { id: "pylogic-q5", prompt: "For age 65, what does age >= 18 and age <= 60 give?", options: ["True", "False"], answer: 1, explanation: "65 <= 60 is False, so True and False = False." },
      { id: "pylogic-q6", prompt: "What does print(not (4 < 2) or 3 == 4 and 1 < 2) display?", options: ["True", "False"], answer: 0, explanation: "True or (False and True) = True or False = True." },
      {
        id: "pylogic-q7",
        prompt: "Which expression correctly means 'ID card AND (fee paid OR scholarship)'?",
        options: ["has_id and fee_paid or scholarship", "has_id and (fee_paid or scholarship)", "(has_id and fee_paid) or scholarship", "has_id or fee_paid and scholarship"],
        answer: 1,
        explanation: "Brackets group the or part so it is checked first.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pylogicQuestions.map((question) => [question.id, question]));

for (const topic of pylogicTopics) {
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
  for (const question of pylogicQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
