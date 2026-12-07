import type { Question } from "../types";
import { out, py, pyStatement, scheme, text } from "./mrShared";

export const mrfuncQuestions: Question[] = [
  {
    id: "mrfunc-f1",
    topicId: "mrfunc",
    conceptId: "mr-fn-def",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Functions",
    marks: 2,
    statement: "What is a function? Write a function that returns the square of a number and call it.",
    answer: [
      text("A function is a named block of code that does one job. It is defined once with def and can be called many times. Values go in through parameters, and the result comes back with return."),
      py("def square(n):\n    return n * n\n\nprint(square(4))\nprint(square(9))"),
      out("16\n81"),
    ],
    keywords: ["named block of code", "parameters", "return"],
  },
  {
    id: "mrfunc-f2",
    topicId: "mrfunc",
    conceptId: "mr-fn-multi",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Returning several values",
    marks: 2,
    statement: "How can a function return more than one value?",
    answer: [
      text("Write the values separated by commas after return. Python packs them into a tuple, and the caller can unpack them into separate variables."),
      py("def min_max(a):\n    return min(a), max(a)\n\nlo, hi = min_max([4, 9, 1])\nprint(lo, hi)\nprint(min_max([4, 9, 1]))"),
      out("1 9\n(1, 9)"),
    ],
    keywords: ["packs them into a tuple", "unpack"],
  },
  {
    id: "mrfunc-a1",
    topicId: "mrfunc",
    conceptId: "mr-fn-mutable",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Mutable objects in functions",
    marks: 5,
    statement: "Predict the output of the following program and justify your answer by explaining how mutable objects behave when passed to a function.",
    statementCode: pyStatement("def modify(data):\n    data.append(4)\n    data = [10, 20]\n    print(data)\n\nnums = [1, 2, 3]\nmodify(nums)\nprint(nums)"),
    source: "Mid-2 Set 1, Q8",
    answer: [
      out("[10, 20]\n[1, 2, 3, 4]"),
      scheme("Output – 2M. Justification – 3M:"),
      text("Lists are mutable and are passed as a reference to the same object, so data.append(4) changes the caller’s list nums (it becomes [1, 2, 3, 4]). The statement data = [10, 20] only rebinds the local name data to a new list; it does not affect nums. Hence the function prints [10, 20] but the caller still sees the modified original list [1, 2, 3, 4]."),
    ],
    keywords: ["reference to the same object", "rebinds the local name"],
  },
];
