import type { Topic } from "../types";
import { paperQuestion } from "./paper";

export const statsQuestions = [
  paperQuestion({
    id: "st-q1", topicId: "descriptive", conceptId: "stat-kinds", code: "Q1", level: "L2", marks: 3,
    subtopic: "Descriptive and inferential",
    statement: "Classify each statement as descriptive or inferential statistics, and say why.\n(i) The class average is 21.4.\n(ii) From 500 users, about 68% prefer dark mode.\n(iii) A histogram shows most sessions last 30–40 minutes.",
    keywords: ["descriptive", "inferential"],
    answer: [{ kind: "bullets", items: ["(i) Descriptive — it summarises this class.", "(ii) Inferential — a sample is used to say something about a larger group.", "(iii) Descriptive — the histogram describes the observed sessions."] }],
  }),
  paperQuestion({
    id: "st-q2", topicId: "descriptive", conceptId: "stat-scales", code: "Q2", level: "L1", marks: 3,
    subtopic: "Types of data",
    statement: "Classify: number of siblings, body temperature, blood group, satisfaction rated 1 to 5.",
    keywords: ["discrete", "continuous", "ordinal"],
    answer: [{ kind: "bullets", items: ["Siblings: quantitative, discrete.", "Body temperature: quantitative, continuous.", "Blood group: qualitative.", "Satisfaction 1–5: qualitative, ordinal. Some texts treat it as discrete quantitative; state the reason you use."] }],
  }),
  paperQuestion({
    id: "st-q3", topicId: "descriptive", conceptId: "stat-scales", code: "Q3", level: "L2", marks: 3,
    subtopic: "Scales",
    statement: "Name the scale of a PIN, a grade A/B/C, temperature in °C, and a salary. Where is ranking meaningful, and where is a ratio meaningful?",
    keywords: ["nominal", "ordinal", "interval", "ratio"],
    answer: [{ kind: "bullets", items: ["PIN: nominal.", "Grade: ordinal.", "°C: interval. 20°C is not twice 10°C.", "Salary: ratio. ₹40,000 is twice ₹20,000.", "Ranking is meaningful for ordinal, interval and ratio. A meaningful ratio needs a true zero, so only the ratio scale."] }],
  }),
  paperQuestion({
    id: "st-q4", topicId: "descriptive", conceptId: "stat-charts", code: "Q4", level: "L2", marks: 3,
    subtopic: "Bar and histogram",
    statement: "Contrast a bar chart and a histogram. When is a frequency polygon useful?",
    keywords: ["bar chart", "histogram"],
    answer: [{ kind: "text", text: "A bar chart has gaps, and the category order is a choice. A histogram has touching bars on a continuous axis. A frequency polygon is useful when comparing distributions or showing the shape." }],
  }),
  paperQuestion({
    id: "st-q5", topicId: "descriptive", conceptId: "stat-frequency", code: "Q5", level: "L3", marks: 5,
    subtopic: "Frequency",
    statement: "Five classes have frequencies 8, 14, 20, 12 and 6. Find N, the relative frequencies and the cumulative frequencies. What does the cumulative frequency of the third class mean?",
    keywords: ["relative frequency", "cumulative"],
    answer: [{ kind: "text", text: "N = 60. Relative: 8/60 = 0.133, 14/60 = 0.233, 20/60 = 0.333, 12/60 = 0.200, 6/60 = 0.100. They sum to 1. Cumulative: 8, 22, 42, 54, 60. The cumulative frequency 42 of class 3 means 42 of the 60 observations (70%) lie in class 3 or below." }],
  }),
  paperQuestion({
    id: "st-q6", topicId: "descriptive", conceptId: "stat-centre", code: "Q6", level: "L3", marks: 3,
    subtopic: "Mean, median, mode",
    statement: "Find the mean, median and mode of 7, 3, 9, 3, 5, 8, 3, 10.",
    keywords: ["mean", "median", "mode"],
    answer: [{ kind: "bullets", items: ["Mean = 48/8 = 6.", "Sorted: 3, 3, 3, 5, 7, 8, 9, 10. Median = (5 + 7)/2 = 6.", "Mode = 3."] }],
  }),
  paperQuestion({
    id: "st-q7", topicId: "descriptive", conceptId: "stat-centre", code: "Q7", level: "L3", marks: 5,
    subtopic: "Corrected mean",
    statement: "The mean of 20 observations was calculated as 40. One observation 53 had been entered as 35. Find the corrected mean.",
    keywords: ["corrected mean"],
    answer: [{ kind: "text", text: "Incorrect total = 800. Corrected total = 800 − 35 + 53 = 818. Corrected mean = 818/20 = 40.9. The mean rises by 18/20 = 0.9." }],
  }),
  paperQuestion({
    id: "st-q8", topicId: "descriptive", conceptId: "stat-centre", code: "Q8", level: "L3", marks: 5,
    subtopic: "Added observation",
    statement: "The mean of 8 numbers is 15. After one more number, the mean of 9 numbers is 16. Find the number added. Would the median necessarily change?",
    keywords: ["added number", "median"],
    answer: [{ kind: "text", text: "Total of 8 = 120. Total of 9 = 144. Number added = 24. The mean rose because 24 is above the old mean. The median need not move the same way: the median is resistant and the mean is not." }],
  }),
  paperQuestion({
    id: "st-q9", topicId: "descriptive", conceptId: "stat-spread", code: "Q9", level: "L3", marks: 5,
    subtopic: "Variance",
    statement: "For 2, 4, 4, 4, 5, 5, 7, 9 find the population variance and standard deviation, then the sample versions.",
    keywords: ["variance", "Bessel"],
    answer: [{ kind: "text", text: "Mean = 5. Σ(x − mean)² = 32. Population σ² = 32/8 = 4, σ = 2. Sample s² = 32/7 ≈ 4.57, s ≈ 2.14. Dividing by n − 1 is Bessel’s correction." }],
  }),
  paperQuestion({
    id: "st-q10", topicId: "descriptive", conceptId: "stat-spread", code: "Q10", level: "L3", marks: 3,
    subtopic: "Linear change",
    statement: "A variable has mean 50 and standard deviation 4. Find the mean and standard deviation of y = 3x + 2.",
    keywords: ["3x + 2"],
    answer: [{ kind: "text", text: "New mean = 3(50) + 2 = 152. New SD = |3| × 4 = 12. Adding a constant shifts the mean only. Multiplying by c multiplies the mean by c, the SD by |c|, and the variance by c²." }],
  }),
  paperQuestion({
    id: "st-q11", topicId: "descriptive", conceptId: "stat-box", code: "Q11", level: "L3", marks: 5,
    subtopic: "Quartiles",
    statement: "For 12, 7, 3, 15, 9, 21, 18, 5, 10, 14, 6 find Q1, Q2, Q3, the IQR, the quartile deviation and the range. Why is the quartile deviation better than the range here?",
    keywords: ["quartile", "IQR"],
    answer: [{ kind: "text", text: "Sorted, n = 11: 3, 5, 6, 7, 9, 10, 12, 14, 15, 18, 21. Q2 = 10, Q1 = 6, Q3 = 15, IQR = 9, quartile deviation = 4.5, range = 18. The range uses only the extremes. The quartile deviation describes the middle 50% and resists outliers." }],
  }),
  paperQuestion({
    id: "st-q12", topicId: "descriptive", conceptId: "stat-box", code: "Q12", level: "L2", marks: 3,
    subtopic: "Box plot",
    statement: "A box plot has minimum 5, Q1 = 10, median 13, Q3 = 22 and maximum 40. Name the five-number summary, compute the IQR, and comment on the skewness.",
    keywords: ["box plot", "skew"],
    answer: [{ kind: "text", text: "Five-number summary: 5, 10, 13, 22, 40. IQR = 12. The median is nearer Q1 than Q3, and the upper whisker is longer, so the distribution is positively (right) skewed. The mean would exceed the median." }],
  }),
  paperQuestion({
    id: "st-q13", topicId: "chance", conceptId: "stat-events", code: "Q13", level: "L1", marks: 3,
    subtopic: "Sample space",
    statement: "Two fair coins are tossed. Write the sample space, the event “at least one head”, its probability, and whether it is simple or compound.",
    keywords: ["sample space", "compound"],
    answer: [{ kind: "text", text: "S = {HH, HT, TH, TT}. E = {HH, HT, TH}, P = 3/4. More than one outcome, so compound." }],
  }),
  paperQuestion({
    id: "st-q14", topicId: "chance", conceptId: "stat-events", code: "Q14", level: "L2", marks: 3,
    subtopic: "Exclusive and independent",
    statement: "Distinguish mutually exclusive events and independent events. Can two events with non-zero probabilities be both?",
    keywords: ["mutually exclusive", "independent"],
    answer: [{ kind: "text", text: "Exclusive: they cannot occur together, so the intersection is 0. Independent: P(A ∩ B) = P(A)P(B). They cannot be both when both probabilities are positive, because exclusive forces the intersection to 0 while independence needs the product, which is positive." }],
  }),
  paperQuestion({
    id: "st-q15", topicId: "chance", conceptId: "stat-dice", code: "Q15", level: "L3", marks: 5,
    subtopic: "Addition rule",
    statement: "A number is chosen at random from 1 to 30. Find the probability it is (a) a multiple of 4, (b) a multiple of 4 or a multiple of 5.",
    keywords: ["addition rule"],
    answer: [{ kind: "text", text: "(a) 7/30. (b) 7/30 + 6/30 − 1/30 = 12/30 = 2/5. The overlap is 20, and it must be subtracted." }],
  }),
  paperQuestion({
    id: "st-q16", topicId: "chance", conceptId: "stat-dice", code: "Q16", level: "L3", marks: 5,
    subtopic: "Two dice",
    statement: "Two fair dice are thrown. Find the probability that (a) the sum is 7, (b) the sum is at least 10, (c) at least one die shows a 6.",
    keywords: ["dice", "sum 7"],
    answer: [{ kind: "bullets", items: ["36 outcomes.", "(a) 6/36 = 1/6.", "(b) 6/36 = 1/6.", "(c) 1 − 25/36 = 11/36."] }],
  }),
  paperQuestion({
    id: "st-q17", topicId: "chance", conceptId: "stat-cards", code: "Q17", level: "L3", marks: 5,
    subtopic: "Cards",
    statement: "One card is drawn from 52. Find the probability it is (a) a king or a heart, (b) neither a king nor a heart.",
    keywords: ["king", "heart"],
    answer: [{ kind: "text", text: "(a) 4/52 + 13/52 − 1/52 = 16/52 = 4/13. (b) 36/52 = 9/13." }],
  }),
  paperQuestion({
    id: "st-q18", topicId: "chance", conceptId: "stat-conditional", code: "Q18", level: "L3", marks: 5,
    subtopic: "Conditional probability",
    statement: "In a class of 60, 35 like tea, 30 like coffee and 15 like both. Find (a) P(coffee | tea), (b) P(tea | coffee), (c) P(neither). Are the two likes independent?",
    keywords: ["conditional", "tea", "coffee"],
    answer: [{ kind: "text", text: "(a) 15/35 = 3/7. (b) 15/30 = 1/2. (c) 10/60 = 1/6. P(T)P(C) = 1050/3600 ≈ 0.292 and P(both) = 0.25, so they are not independent." }],
  }),
  paperQuestion({
    id: "st-q19", topicId: "chance", conceptId: "stat-conditional", code: "Q19", level: "L3", marks: 5,
    subtopic: "Independence test",
    statement: "Given P(A) = 0.6, P(B) = 0.5 and P(A ∪ B) = 0.8, find P(A ∩ B), P(A|B) and P(B|A). Are A and B independent? Are they mutually exclusive?",
    keywords: ["intersection"],
    answer: [{ kind: "text", text: "Intersection = 0.3. P(A|B) = 0.6. P(B|A) = 0.5. The product is 0.30, so independent. The intersection is not 0, so not mutually exclusive." }],
  }),
  paperQuestion({
    id: "st-q20", topicId: "chance", conceptId: "stat-total", code: "Q20", level: "L3", marks: 5,
    subtopic: "Total probability",
    statement: "Machines A, B and C produce 30%, 45% and 25% of the output, with defect rates 2%, 3% and 4%. Find the probability an item is defective, and say why the machines must form a partition.",
    keywords: ["total probability", "partition"],
    answer: [{ kind: "text", text: "P(D) = 0.30(0.02) + 0.45(0.03) + 0.25(0.04) = 0.0295. Exhaustive so nothing is missed; mutually exclusive so nothing is counted twice. This P(D) is the denominator in Bayes’ theorem for P(B|D)." }],
  }),
  paperQuestion({
    id: "st-q21", topicId: "chance", conceptId: "stat-count", code: "Q21", level: "L3", marks: 5,
    subtopic: "Counting",
    statement: "How many 4-letter codes can be formed from MATHS (a) without repetition and (b) with repetition? How many ways can a committee of 3 be chosen from 8 people?",
    keywords: ["permutation", "combination"],
    answer: [{ kind: "text", text: "(a) 5 × 4 × 3 × 2 = 120 = ⁵P₄. (b) 5⁴ = 625. Committee: ⁸C₃ = 56. The first two use the fundamental principle of counting." }],
  }),
  paperQuestion({
    id: "st-q22", topicId: "chance", conceptId: "stat-count", code: "Q22", level: "L3", marks: 3,
    subtopic: "Empirical probability and odds",
    statement: "A coin is tossed 400 times and shows 230 heads. Compare the empirical probability with the theoretical probability. If P = 0.25, what are the odds for and against?",
    keywords: ["empirical", "odds"],
    answer: [{ kind: "text", text: "Empirical P(H) = 230/400 = 0.575. Theoretical P(H) = 0.5. Odds for 0.25 are 1:3 in favour and 3:1 against." }],
  }),
];

export const statsQuestionById = Object.fromEntries(statsQuestions.map((question) => [question.id, question]));

function concept(id: string, title: string, summary: string, demo: string, term: string, text: string, memory: string[], questionIds: string[]) {
  return { id, title, summary, demo, definition: { term, text }, memory, questionIds, searchTerms: memory };
}

export const statsTopics: Topic[] = [
  {
    id: "descriptive",
    title: "Descriptive statistics",
    summary: "Name the kind of number, draw it, then summarise the centre and the spread.",
    counts: { total: 12, foundational: 5, applied: 7, important: 0 },
    concepts: [
      concept("stat-kinds", "Descriptive or inferential", "A summary of this data, or a claim about a larger group.", "stat-kinds", "Descriptive statistics", "Descriptive statistics summarise the data you already have, such as this class’s average of 21.4 or a histogram of the sessions you measured. Inferential statistics use a sample to say something about a larger group you did not measure, such as claiming that about 68% of users prefer dark mode from a sample of 500. The difference is whether the claim stays inside the data or steps beyond it.", ["Class average 21.4 is descriptive.", "500 users, about 68% dark mode, is inferential."], ["st-q1"]),
      concept("stat-scales", "Types and scales", "Discrete, continuous, and the four scales.", "stat-scales", "Scale", "A discrete count comes in whole steps, such as the number of siblings. A continuous measure can fall between the steps, such as body temperature. The scale then says what arithmetic is allowed. Nominal only names, as a PIN does. Ordinal ranks, as a grade does. Interval has equal steps but no true zero, so 20°C is not twice 10°C. Ratio has a true zero, so a salary of ₹40,000 is twice ₹20,000.", ["Siblings are discrete. Temperature is continuous.", "PIN nominal, grade ordinal, °C interval, salary ratio."], ["st-q2", "st-q3"]),
      concept("stat-charts", "Bar chart and histogram", "Gaps and a free order, or touching bars on a continuous axis.", "stat-charts", "Histogram", "A bar chart is for categories. The bars have gaps, and you may reorder them, because the axis is not a number line. A histogram is for a continuous measurement. The bars touch, because a gap would mean a range of values that cannot occur. A frequency polygon joins the tops of those bars when the shape of two distributions needs to be compared.", ["A frequency polygon compares shapes."], ["st-q4"]),
      concept("stat-frequency", "Frequency", "Relative frequency is f/N. Cumulative frequency stacks the classes.", "stat-frequency", "Relative frequency", "Frequency is how many observations fall in a class. Relative frequency divides that count by N, so the classes can be compared as shares, and the shares sum to 1. Cumulative frequency adds the classes from the left, so it answers how many observations fall at that class or below. With 8, 14, 20, 12 and 6, N is 60, and the third cumulative frequency is 42.", ["Relative frequencies sum to 1."], ["st-q5"]),
      concept("stat-centre", "Mean and median", "The mean moves with every value. The median need not.", "stat-centre", "Mean", "The mean is the total divided by how many numbers there are, so every value pulls it. The eight values 7, 3, 9, 3, 5, 8, 3, 10 total 48, and the mean is 6. The median is the middle of the sorted list, so it resists one extreme. Adding 24 to a set whose mean is 15 raises the new mean to 16, because 24 is above the old mean. The median need not move with it.", ["Corrected mean: 818/20 = 40.9.", "Number added = 24."], ["st-q6", "st-q7", "st-q8"]),
      concept("stat-spread", "Spread", "Deviations, then a change of scale.", "stat-spread", "Variance", "Spread asks how far the values sit from the mean. For 2, 4, 4, 4, 5, 5, 7, 9 the mean is 5 and the squared deviations sum to 32. Dividing by 8 gives the population variance 4. Dividing by 7, one less than the count, gives the sample variance. Adding a constant shifts the mean and leaves the spread unchanged. Multiplying by 3, as in y = 3x + 2, multiplies the standard deviation by 3, so mean 50 and SD 4 become 152 and 12.", ["Adding a constant does not change the SD."], ["st-q9", "st-q10"]),
      concept("stat-box", "Quartiles and the box", "The box is the middle half. A long upper whisker is a right skew.", "stat-box", "Five-number summary", "Quartiles cut the sorted list into quarters. Q1, the median, and Q3 are the three cuts. The box is the middle half, from Q1 to Q3, and the whiskers run to the minimum and maximum. On the worked list of 11 numbers, Q1 is 6, the median is 10, and Q3 is 15. The given box 5, 10, 13, 22, 40 has its median nearer Q1 and a longer upper whisker, so the distribution is right-skewed and the mean would sit above the median.", ["IQR of the box is 12.", "Quartile deviation ignores the extremes; the range does not."], ["st-q11", "st-q12"]),
    ],
    revision: [
      { label: "Kind", text: "This class is descriptive. A claim about all users is inferential.", conceptId: "stat-kinds" },
      { label: "N", text: "8 + 14 + 20 + 12 + 6 = 60. Third cumulative frequency is 42.", conceptId: "stat-frequency" },
      { label: "24", text: "Eight numbers average 15. Nine average 16. The added number is 24.", conceptId: "stat-centre" },
      { label: "152 and 12", text: "y = 3x + 2.", conceptId: "stat-spread" },
    ],
    quickCheck: [{ id: "st-c1", prompt: "y = 3x + 2, mean 50, SD 4. The new SD is", options: ["12", "152", "4", "6"], answer: 0, explanation: "Multiply the SD by |3|. The +2 does not change it." }],
  },
  {
    id: "chance",
    title: "Probability",
    summary: "Count the outcomes, then the overlap, the condition, and the ways to choose.",
    counts: { total: 10, foundational: 2, applied: 8, important: 0 },
    concepts: [
      concept("stat-events", "Events", "A compound event has more than one outcome. Exclusive and independent cannot both hold when both probabilities are positive.", "stat-events", "Compound event", "The sample space is every equally likely outcome. Two coins give HH, HT, TH, and TT. At least one head is three of those four, so the probability is 3/4. It is compound because it contains more than one outcome. Mutually exclusive events cannot happen together. Independent events multiply. If both probabilities are positive, the events cannot be both exclusive and independent, because exclusive forces the overlap to zero while independence needs the product.", ["S has four outcomes."], ["st-q13", "st-q14"]),
      concept("stat-dice", "Dice and the addition rule", "Subtract the overlap. A 6×6 grid shows the sums.", "stat-dice", "Addition rule", "P(A or B) adds the two probabilities and subtracts the overlap, because the shared outcomes were counted twice. From 1 to 30, a multiple of 4 or of 5 has probability 2/5 after removing 20. Two dice have 36 equally likely outcomes. Sum 7 and sum at least 10 are each 6 of those 36. At least one 6 is easier by the complement: 1 minus the 25 outcomes with no 6.", ["36 equally likely outcomes."], ["st-q15", "st-q16"]),
      concept("stat-cards", "A card", "King or heart counts the king of hearts once.", "stat-cards", "King or heart", "A standard pack has 52 cards, 4 kings, and 13 hearts. The king of hearts is in both lists, so adding 4 and 13 counts it twice. Subtract that one card: 16/52, which is 4/13. Neither a king nor a heart is the complement, 36/52.", ["The overlap is the king of hearts."], ["st-q17"]),
      concept("stat-conditional", "Condition and independence", "Restrict the denominator to the given event, then compare with the product.", "stat-conditional", "Conditional probability", "A condition restricts the denominator to the students who already satisfy it. Of the 35 who like tea, 15 also like coffee, so P(coffee given tea) is 15/35 = 3/7. Independence would need that to equal P(coffee), which is 1/2, so tea and coffee are not independent. With P(A) = 0.6, P(B) = 0.5 and P(A or B) = 0.8, the overlap is 0.3, which equals the product, so those events are independent but not exclusive.", ["Neither drink: 10 students."], ["st-q18", "st-q19"]),
      concept("stat-total", "Law of total probability", "Weight each machine by how much it produces.", "stat-total", "Partition", "An item comes from machine A, B, or C, and those machines cover every item exactly once. The probability it is defective is each machine’s share of the output times its defect rate: 0.30×0.02 + 0.45×0.03 + 0.25×0.04 = 0.0295. If a machine were missing, or an item were counted twice, that weighted sum would be wrong. This probability is also the denominator in Bayes’ theorem.", ["This probability is the Bayes denominator."], ["st-q20"]),
      concept("stat-count", "Counting", "Multiply the choices. A committee does not care about order.", "stat-count", "Fundamental principle", "If each step has its own number of choices, multiply them. A 4-letter code from MATHS without repetition is 5 × 4 × 3 × 2 = 120, because each letter used cannot be used again. With repetition it is 5⁴ = 625. A committee of 3 from 8 does not care about order, so it is a combination, 56, not a permutation. Empirical probability uses the observed count: 230 heads in 400 tosses is 0.575, against a theoretical 0.5.", ["Order matters in the code. It does not in the committee."], ["st-q21", "st-q22"]),
    ],
    revision: [
      { label: "Sum 7", text: "6 of 36, which is 1/6.", conceptId: "stat-dice" },
      { label: "Card", text: "King or heart is 16/52.", conceptId: "stat-cards" },
      { label: "Tea", text: "P(coffee | tea) = 3/7. Not independent.", conceptId: "stat-conditional" },
      { label: "Codes", text: "120 without repetition, 56 committees.", conceptId: "stat-count" },
    ],
    quickCheck: [{ id: "st-c2", prompt: "King or heart from 52 cards is", options: ["16/52", "17/52", "4/52", "13/52"], answer: 0, explanation: "4 + 13 − 1 = 16." }],
  },
];

for (const topic of statsTopics) {
  const seen = new Set<string>();
  for (const conceptItem of topic.concepts) {
    for (const id of conceptItem.questionIds) {
      const question = statsQuestionById[id];
      if (!question || question.conceptId !== conceptItem.id) throw new Error(id);
      seen.add(id);
    }
  }
  for (const question of statsQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(question.id);
  }
}
