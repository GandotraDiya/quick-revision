import type { Topic } from "../types";
import { paperQuestion } from "./paper";

export const reasoningQuestions = [
  paperQuestion({
    id: "lr-q1", topicId: "seating", conceptId: "seat-linear", code: "Q1", level: "L3", marks: 3,
    subtopic: "Linear, facing North",
    statement: "Six friends P, Q, R, S, T and U sit in a straight row facing North. R sits at the extreme left end and U at the extreme right end. S is third from the left. Q sits immediately to the right of S and P sits immediately to the left of S. Who sits second to the right of P?",
    keywords: ["R P S Q T U"],
    answer: [{ kind: "text", text: "Left to right, facing North: R – P – S – Q – T – U. Second to the right of P is Q." }],
  }),
  paperQuestion({
    id: "lr-q2", topicId: "seating", conceptId: "seat-linear", code: "Q2", level: "L2", marks: 3,
    subtopic: "Left and right",
    statement: "Distinguish “immediately to the left”, “to the left” and “second to the left”.",
    keywords: ["immediately", "second to the left"],
    answer: [{ kind: "text", text: "Immediately to the left is the next person, with nobody between. To the left is anywhere on that side. Second to the left has exactly one person between, on the left. Reading one phrase as another places someone in the wrong seat, and later clues built on that seat fail." }],
  }),
  paperQuestion({
    id: "lr-q3", topicId: "seating", conceptId: "seat-circular", code: "Q3", level: "L2", marks: 3,
    subtopic: "Facing the centre",
    statement: "In a circle, people face the centre. Which way is left, and which way is right? What changes if they face outward?",
    keywords: ["clockwise", "facing centre"],
    answer: [{ kind: "text", text: "Facing the centre, left is clockwise and right is anticlockwise. Facing outward reverses both. Opposite and between are unaffected." }],
  }),
  paperQuestion({
    id: "lr-q4", topicId: "relations", conceptId: "rel-words", code: "Q4", level: "L2", marks: 3,
    subtopic: "Relation words",
    statement: "Define paternal uncle, maternal uncle, cousin, nephew and niece, and say which generation each belongs to.",
    keywords: ["uncle", "cousin", "nephew"],
    answer: [{ kind: "text", text: "A paternal uncle is the father’s brother. A maternal uncle is the mother’s brother. A cousin is an uncle’s or aunt’s child, the same generation as you. A nephew is a sibling’s son, one generation below. A niece is a sibling’s daughter, one generation below." }],
  }),
  paperQuestion({
    id: "lr-q5", topicId: "seating", conceptId: "seat-circular", code: "Q5", level: "L3", marks: 5,
    subtopic: "Circular",
    statement: "J, K, L, M, N and O sit around a circular table facing the centre. J sits opposite M. K sits immediately to the right of J. L sits immediately to the left of M. N sits immediately to the right of M. O takes the remaining seat. (a) Who sits opposite N? (b) Who sits between J and N?",
    keywords: ["circular", "opposite"],
    answer: [{ kind: "text", text: "Fix J at seat 1. M is opposite at 4. Right is anticlockwise, so K is at 6. L is clockwise of M, at 5. N is at 3. O is at 2. (a) K sits opposite N. (b) O sits between J and N." }],
  }),
  paperQuestion({
    id: "lr-q6", topicId: "relations", conceptId: "rel-family", code: "Q6", level: "L3", marks: 3,
    subtopic: "A photograph",
    statement: "Pointing to a photograph, Raj said, “She is the daughter of my grandfather’s only son.” How is the woman related to Raj?",
    keywords: ["grandfather", "sister"],
    answer: [{ kind: "text", text: "Grandfather’s only son is Raj’s father. The woman is that father’s daughter, so she is Raj’s sister. If the grandfather were the maternal grandfather, his only son would be a maternal uncle and the woman would be a cousin. The usual reading takes the paternal line." }],
  }),
  paperQuestion({
    id: "lr-q7", topicId: "seating", conceptId: "seat-rows", code: "Q7", level: "L3", marks: 5,
    subtopic: "Two rows",
    statement: "A, B and C sit in Row 1 facing South. P, Q and R sit in Row 2 facing North. B sits in the middle and faces Q. A sits immediately to the right of B. R does not face A. Who faces C?",
    keywords: ["two rows", "faces"],
    answer: [{ kind: "text", text: "Row 1 (South): A – B – C. Row 2 (North): P – Q – R. R faces C. Because Row 1 faces South, A’s place to the right of B is on the observer’s left." }],
  }),
  paperQuestion({
    id: "lr-q8", topicId: "relations", conceptId: "rel-family", code: "Q8", level: "L3", marks: 5,
    subtopic: "A family",
    statement: "P is the father of Q. Q is the sister of R. R is married to S. T is the son of S. U is the mother of Q. (a) How is P related to T? (b) How is U related to R? (c) Can you say whether P is T’s paternal or maternal grandfather?",
    keywords: ["grandfather", "gender"],
    answer: [{ kind: "text", text: "(a) P is T’s grandfather. (b) U is R’s mother. (c) No. R’s gender is not given, so paternal or maternal cannot be decided." }],
  }),
  paperQuestion({
    id: "lr-q9", topicId: "seating", conceptId: "seat-linear", code: "Q9", level: "L3", marks: 3,
    subtopic: "Facing South",
    statement: "Seven persons sit in a row facing South. Q sits in the middle. N sits second to the right of Q and R sits immediately to the left of Q. How many persons sit between N and R?",
    keywords: ["facing South"],
    answer: [{ kind: "text", text: "Q is in seat 4. Facing South, right is toward smaller numbers, so N is in seat 2. Left is toward larger numbers, so R is in seat 5. Two persons sit between N and R." }],
  }),
  paperQuestion({
    id: "lr-q10", topicId: "relations", conceptId: "rel-code", code: "Q10", level: "L3", marks: 5,
    subtopic: "Coded relations",
    statement: "A * B means A is the father of B. A / B means A is the sister of B. A + B means A is the wife of B. How is X related to W in X * Y / Z + W?",
    keywords: ["father-in-law"],
    answer: [{ kind: "text", text: "X is the father of Y. Y is the sister of Z, so X is also Z’s father. Z is the wife of W. X is the father of W’s wife, so X is the father-in-law of W." }],
  }),
  paperQuestion({
    id: "lr-q11", topicId: "relations", conceptId: "rel-code", code: "Q11", level: "L3", marks: 5,
    subtopic: "Coded relations",
    statement: "P @ Q means P is the son of Q. P # Q means P is the daughter of Q. P & Q means P is the husband of Q. From A @ B & C # D, how is D related to A? Is D’s gender known?",
    keywords: ["maternal", "gender unknown"],
    answer: [{ kind: "text", text: "A is the son of B. B is the husband of C, so B and C are A’s parents. C is the daughter of D, so D is a parent of A’s mother. D’s gender is not known. D is A’s maternal grandparent." }],
  }),
  paperQuestion({
    id: "lr-q12", topicId: "seating", conceptId: "seat-linear", code: "Q12", level: "L3", marks: 5,
    subtopic: "Eight persons",
    statement: "Eight persons A–H sit facing North. D sits fourth from the left. Exactly two persons sit between D and G, and G sits to the right of D. B sits at the extreme right. A sits second to the left of D. H sits between A and D. E sits immediately to the left of A. C sits immediately to the right of D. F takes the remaining seat. How many persons sit between H and G, and who sits third to the left of F?",
    keywords: ["E A H D C F G B"],
    answer: [{ kind: "text", text: "E – A – H – D – C – F – G – B. Three persons sit between H and G. Third to the left of F is H." }],
  }),
  paperQuestion({
    id: "lr-q13", topicId: "relations", conceptId: "rel-family", code: "Q13", level: "L2", marks: 3,
    subtopic: "Generations",
    statement: "M is the mother of O. O is the father of N. P is the brother of O. (a) How is P related to N? (b) How is M related to P? (c) Which generation is N, relative to M?",
    keywords: ["uncle", "grandmother"],
    answer: [{ kind: "text", text: "(a) P is N’s paternal uncle. (b) M is P’s mother. (c) N is two generations below M. M is N’s paternal grandmother." }],
  }),
  paperQuestion({
    id: "lr-q14", topicId: "seating", conceptId: "seat-strategy", code: "Q14", level: "L2", marks: 3,
    subtopic: "Strategy",
    statement: "You meet “A sits second to the left of B”, but neither position is known. How should you handle the clue?",
    keywords: ["block", "skip"],
    answer: [{ kind: "text", text: "Do not guess a seat. Place people whose positions are already fixed, then return. If nothing else fixes them, treat A–_–B as a block and test the positions where it fits. In a circle, left depends on the facing direction. Check every clue at the end." }],
  }),
];

export const reasoningQuestionById = Object.fromEntries(reasoningQuestions.map((question) => [question.id, question]));

export const reasoningTopics: Topic[] = [
  {
    id: "seating",
    title: "Seating arrangements",
    summary: "Each Next clue places the next person. Then the row is complete.",
    counts: { total: 8, foundational: 3, applied: 5, important: 0 },
    concepts: [
      {
        id: "seat-linear",
        title: "A straight row",
        summary: "Facing North, left to right is the page. Facing South reverses a person’s left and right.",
        demo: "seat-linear",
        definition: { term: "Linear arrangement", text: "Number the seats from the observer’s left and place the ends and the middle before anyone else. Immediately means the next seat. Second to the left skips exactly one seat. Facing North, left and right match the page. Facing South, a person’s right points toward the smaller seat numbers, which is why N and R are not where a North-facing reading would put them." },
        memory: ["R P S Q T U. Second to the right of P is Q.", "E A H D C F G B. Three between H and G. Third left of F is H.", "Facing South, N and R have two people between them."],
        questionIds: ["lr-q1", "lr-q2", "lr-q9", "lr-q12"],
        searchTerms: ["facing North", "facing South", "row"],
      },
      {
        id: "seat-circular",
        title: "A circle",
        summary: "Facing the centre, left is clockwise and right is anticlockwise.",
        demo: "seat-circular",
        definition: { term: "Circular arrangement", text: "Fix one person, then walk from them, because a circle has no end. Facing the centre, left is clockwise and right is anticlockwise. Facing outward reverses both. Opposite and between do not change. In a circle of six, the person opposite is three seats away: J at seat 1 faces M at seat 4." },
        memory: ["J, O, N, M, L, K around the table.", "K is opposite N. O sits between J and N."],
        questionIds: ["lr-q3", "lr-q5"],
        searchTerms: ["circular", "clockwise"],
      },
      {
        id: "seat-rows",
        title: "Two rows",
        summary: "Row 1 faces South. Row 2 faces North. Each person faces one other.",
        demo: "seat-rows",
        definition: { term: "Two rows", text: "Two rows face each other, so each person has one person opposite. Number both rows from the observer’s left: the same number faces the same number. A person’s own right depends on the direction that row faces. Row 1 faces South, so A to the right of B lands on the observer’s left." },
        memory: ["Row 1: A B C.", "Row 2: P Q R.", "R faces C."],
        questionIds: ["lr-q7"],
        searchTerms: ["two rows", "opposite"],
      },
      {
        id: "seat-strategy",
        title: "When a clue is early",
        summary: "Skip it until one person in it is placed. Or carry the pair as a block.",
        demo: "seat-strategy",
        definition: { term: "Block", text: "When neither person in a clue has a seat yet, guessing a seat invents a position the later clues will have to undo. Skip the clue, or carry the pair as a block: A, an empty seat, B. Place the ends and the middle first, then drop the block into a gap that still fits. Check every clue against the finished row." },
        memory: ["Do not guess.", "Place the ends and the middle first.", "Check every clue against the finished row."],
        questionIds: ["lr-q14"],
        searchTerms: ["block", "clue"],
      },
    ],
    revision: [
      { label: "Six", text: "R P S Q T U. Q is second to the right of P.", conceptId: "seat-linear" },
      { label: "Eight", text: "E A H D C F G B.", conceptId: "seat-linear" },
      { label: "Circle", text: "Left is clockwise when they face the centre.", conceptId: "seat-circular" },
      { label: "Rows", text: "A B C face P Q R. R faces C.", conceptId: "seat-rows" },
    ],
    quickCheck: [{ id: "lr-c1", prompt: "Facing the centre, a person’s left is", options: ["Clockwise", "Anticlockwise", "Toward the centre", "The opposite seat"], answer: 0, explanation: "Left is clockwise. Right is anticlockwise. Facing outward reverses both." }],
  },
  {
    id: "relations",
    title: "Blood relations",
    summary: "A generation at a time, or one pair of the code at a time.",
    counts: { total: 6, foundational: 2, applied: 4, important: 0 },
    concepts: [
      {
        id: "rel-words",
        title: "The words",
        summary: "Uncle is one generation up, to the side. Cousin is your generation. Nephew and niece are one down.",
        demo: "rel-words",
        definition: { term: "Generation", text: "Relations are read by generation and by which parent the link goes through. Paternal goes through the father. Maternal goes through the mother. An uncle or aunt is in the parents’ generation. A cousin is in your generation. A nephew or niece is a sibling’s child, one generation below you." },
        memory: ["Father’s brother: paternal uncle.", "Mother’s brother: maternal uncle.", "Sibling’s son: nephew. Sibling’s daughter: niece."],
        questionIds: ["lr-q4"],
        searchTerms: ["uncle", "cousin", "niece"],
      },
      {
        id: "rel-family",
        title: "A family, one generation at a time",
        summary: "M, then O and P, then N. Gender stays unknown when the paper does not give it.",
        demo: "rel-family",
        definition: { term: "Family", text: "Place the oldest generation first, then the children, then the grandchildren. M is the mother of O, O is the father of N, and P is O’s brother, so P is N’s paternal uncle and M is N’s paternal grandmother. Do not add paternal or maternal when the linking person’s gender is missing, as with R in the family of T." },
        memory: ["P is N’s paternal uncle. M is N’s paternal grandmother.", "Raj’s grandfather’s only son is Raj’s father, so the woman is Raj’s sister.", "P is T’s grandfather. R’s gender decides paternal or maternal, and it is not given."],
        questionIds: ["lr-q6", "lr-q8", "lr-q13"],
        searchTerms: ["grandmother", "sister", "grandfather"],
      },
      {
        id: "rel-code",
        title: "A coded expression",
        summary: "Split into pairs. Draw each pair before reading the next symbol.",
        demo: "rel-code",
        definition: { term: "Coded relation", text: "Each symbol is one relation between the person on the left and the person on the right. Split the expression into pairs and draw each pair before reading the next symbol. In X * Y / Z + W, X is the father of Z and Z is W’s wife, so X is W’s father-in-law. If no symbol states a gender, leave it unknown: D is A’s maternal grandparent, not specifically a grandfather." },
        memory: ["X * Y / Z + W: X is the father-in-law of W.", "A @ B & C # D: D is A’s maternal grandparent, gender unknown."],
        questionIds: ["lr-q10", "lr-q11"],
        searchTerms: ["father-in-law", "code"],
      },
    ],
    revision: [
      { label: "Stack", text: "Uncle beside the parents. Cousin beside you. Nephew and niece below.", conceptId: "rel-words" },
      { label: "M O P N", text: "P is N’s paternal uncle.", conceptId: "rel-family" },
      { label: "Code", text: "X is W’s father-in-law. D’s gender is unknown.", conceptId: "rel-code" },
    ],
    quickCheck: [{ id: "lr-c2", prompt: "In X * Y / Z + W, X is W’s", options: ["Brother", "Father-in-law", "Son", "Uncle"], answer: 1, explanation: "X is the father of Z, and Z is W’s wife." }],
  },
];

for (const topic of reasoningTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = reasoningQuestionById[id];
      if (!question || question.conceptId !== concept.id) throw new Error(id);
      seen.add(id);
    }
  }
  for (const question of reasoningQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(question.id);
  }
}
