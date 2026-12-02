import type { AnswerPart, Question } from "../types";

const OPINION_STEPS = [
  "Read the topic and decide your stand clearly: agree, disagree or partly agree.",
  "Jot down two strong reasons and one real-life example for your stand.",
  "Start with a topic sentence that states your opinion.",
  "Develop each reason in one or two sentences, using linking words such as Firstly, For example and However.",
  "Mention the other side briefly and answer it.",
  "End with a concluding sentence that restates your opinion.",
  "Count the words and check grammar, spelling and punctuation.",
];

function applied(concept: string, steps: string[], model: string, count: string): AnswerPart[] {
  return [
    { kind: "text", text: concept },
    { kind: "text", text: "Steps:" },
    { kind: "bullets", items: steps },
    { kind: "text", text: "Example: Model paragraph:" },
    { kind: "model", text: model, count },
  ];
}

export const PARAGRAPH_MODELS = {
  exercise:
    "Physical exercise offers several benefits to students. It improves physical fitness, strengthens the immune system and helps maintain a healthy body weight. Regular exercise also improves concentration and reduces stress caused by academic work. For example, a student who takes a brisk walk or plays a sport in the evening may feel more energetic while studying. During examination weeks, even a short game of badminton can refresh the mind and improve sleep, which helps students remember what they have learned. Exercise also develops discipline, teamwork and time-management skills. A student who plays in the college football team learns to cooperate with others, follow a fixed schedule and accept both success and failure. Students do not need to spend many hours exercising; thirty minutes of walking, stretching or playing a sport can be useful. Therefore, physical exercise should become a regular part of every student’s daily routine, because a healthy body supports a sharp and active mind.",
  smartphones:
    "In my opinion, smartphones make students’ lives better when they are used wisely. Firstly, they give quick and easy access to useful information. A student can search for the meaning of a difficult term, watch a short tutorial or download lecture notes within minutes. Secondly, smartphones help students stay organised and connected. For example, many college students use class groups to receive timetable changes and calendar apps to remember assignment deadlines. Learning apps also allow them to practise English or coding while travelling to college by bus. However, I agree that smartphones can create stress and distraction. Endless notifications and social media can break concentration and reduce sleep, especially before exams. This problem, though, comes from careless use, not from the device itself. Students can switch off notifications during study hours and set daily screen-time limits. Therefore, I believe smartphones improve student life, provided students control the phone instead of allowing the phone to control them.",
  lectures:
    "Some people believe that recorded video lectures can fully replace live teaching, but I disagree. Recorded lectures are certainly useful. Students can pause, replay and watch them at any time, which helps them revise difficult topics before exams. For example, a student who misses a class because of illness can watch the recording and catch up quickly. However, a recording cannot answer questions. In a live class, a teacher notices confused faces, gives another example and clears doubts immediately. Live teaching also allows discussions, group activities and quick quizzes, which keep students active and attentive. Many students also lose focus when they watch long videos alone, and they may keep postponing them. In my opinion, recorded lectures work best as a support tool rather than a replacement. Colleges should continue live teaching and share recordings afterwards for revision. This combination gives students both personal guidance and flexibility, which leads to better understanding and results.",
  library:
    "Studying in the college library and studying at home both have clear strengths and challenges. The library offers a quiet, disciplined atmosphere with reference books, journals and free internet. When students see others reading around them, they feel motivated to concentrate. For example, a student preparing for a mid-semester exam can finish more revision in two focused hours in the library than in a whole evening at home. However, the library has fixed timings, limited seats during exam weeks and rules that do not allow group discussion. Studying at home, on the other hand, is comfortable and flexible. Students can study late at night, take short breaks and save travel time. Its challenges are distractions such as television, mobile phones and family conversations. I prefer studying in the library because the silent environment helps me concentrate and complete my targets on time. However, I use home study for light revision and for finishing small assignments at night.",
  attendance:
    "I believe that attendance in college classes should be compulsory, at least for first-year students. Regular attendance builds discipline and a fixed routine, which is important when students move from school to college. In class, students can ask questions, take part in discussions and learn from their classmates’ doubts. For example, a student who attends every mathematics lecture usually understands each step of a method, while a student who depends only on notes may miss important explanations. Attendance also helps teachers identify students who are struggling and offer timely support. However, some people argue that college students are adults and should be free to manage their own time. This is a fair point, and a strict rule should allow leave for illness, emergencies and genuine events. In my opinion, a minimum attendance requirement, such as seventy-five per cent, creates a healthy balance between responsibility and freedom and helps students achieve better academic results in the long run.",
  time:
    "Time management is one of the most important skills for college students. In college, students must balance lectures, assignments, laboratory work, clubs and personal life, and there is no one to remind them of every deadline. Good time management helps them complete work on time and reduces stress. For example, a student who makes a weekly plan can divide a large project into small daily tasks instead of finishing everything the night before submission. Simple tools such as a to-do list, a calendar app or a fixed study hour each evening make planning easier. Time management also improves the quality of work, because students get enough time to revise and correct mistakes. Moreover, it leaves time for sports, hobbies and rest, which keep the mind fresh. On the other hand, poor planning leads to missed deadlines, low marks and sleepless nights. Therefore, every student should learn to plan the day, set priorities and avoid wasting time.",
  english:
    "English is an essential skill for engineering students in India. Most textbooks, research papers, software guides and online courses are available in English, so students who read English well can learn faster and more independently. For example, a computer science student who understands English can follow official programming guides and solve errors by reading online forums. English is also very important for campus placements and internships. During group discussions, interviews and presentations, students who speak clearly and confidently create a good impression on recruiters. In the workplace, engineers write emails, reports and project documents, and they often work with clients and teams from different states and countries. Poor communication can cause misunderstandings and delays, even when the technical work is good. Therefore, students should practise English daily by reading articles, writing short paragraphs and speaking in class. Improving English during the first year itself can open many valuable academic and career opportunities in the future.",
};

export const enparagraphQuestions: Question[] = [
  {
    id: "enparagraph-f1",
    topicId: "enparagraph",
    conceptId: "en-pa-parts",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Parts of a paragraph",
    marks: 2,
    statement: "What are the three main parts of a well-organised paragraph? Explain each briefly.",
    answer: [
      { kind: "text", text: "A paragraph is a group of sentences about one main idea." },
      {
        kind: "bullets",
        items: [
          "Topic sentence: the first sentence that states the main idea — Exercise is important for students.",
          "Supporting sentences: reasons, facts and examples that explain the main idea — It improves concentration; for example, …",
          "Concluding sentence: the last sentence that sums up the idea — Therefore, every student should exercise daily.",
        ],
      },
    ],
    keywords: ["one main idea", "Topic sentence", "Supporting sentences", "Concluding sentence"],
  },
  {
    id: "enparagraph-f2",
    topicId: "enparagraph",
    conceptId: "en-pa-linking",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Linking words",
    marks: 2,
    statement: "What are linking words (transition words)? Give four examples with their purpose.",
    answer: [
      { kind: "text", text: "Linking words connect ideas and sentences so that a paragraph flows smoothly and the reader can follow the writer’s thinking." },
      {
        kind: "bullets",
        items: ["Firstly / Secondly — to list points in order.", "For example — to give an example.", "However — to show a contrast.", "Therefore — to show a result or conclusion."],
      },
      { kind: "note", text: "Example: Phones are useful. However, they can distract students." },
    ],
    keywords: ["connect ideas and sentences", "Firstly / Secondly", "For example", "However", "Therefore"],
  },
  {
    id: "enparagraph-a1",
    topicId: "enparagraph",
    conceptId: "en-pa-topic",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Topic paragraph: physical exercise",
    marks: 5,
    statement:
      "Write a well-organised paragraph of 150-170 words on the topic “The Benefits of Physical Exercise for Students”. Support your ideas with relevant examples to ensure clarity, logical development and adequate detail.",
    answer: applied(
      "Concept: A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion. The paragraph must stay within 150–170 words. Marks are given for: relevant content and benefits (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      [
        "List three or four benefits: physical health, concentration and stress relief, discipline and teamwork.",
        "Think of one real example from student life for each main benefit.",
        "Start with a topic sentence that introduces the benefits.",
        "Explain each benefit in order, using linking words (also, for example, therefore).",
        "Add a practical point (how much exercise is enough).",
        "End with a concluding sentence, then count the words (150–170).",
      ],
      PARAGRAPH_MODELS.exercise,
      "(Word count: 156)",
    ),
    keywords: ["topic sentence", "150–170 words", "Marks are given for"],
  },
  {
    id: "enparagraph-a2",
    topicId: "enparagraph",
    conceptId: "en-pa-opinion",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Opinion paragraph: smartphones",
    marks: 5,
    statement:
      "Some people believe that smartphones make students’ lives better, while others think they make student life more stressful and distracting. Write a paragraph of about 150-170 words expressing whether you agree or disagree that smartphones improve students’ lives. Give at least one example from college life.",
    answer: applied(
      "Concept: An opinion paragraph must state a clear stand, support it with reasons and an example, briefly answer the other side and end with a conclusion. The paragraph must stay within 150–170 words. Marks are given for: a clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      OPINION_STEPS,
      PARAGRAPH_MODELS.smartphones,
      "(Word count: 156)",
    ),
    keywords: ["clear stand", "other side", "150–170 words", "Marks are given for"],
  },
  {
    id: "enparagraph-a3",
    topicId: "enparagraph",
    conceptId: "en-pa-opinion",
    code: "A3",
    classification: "A",
    important: true,
    subtopic: "Opinion paragraph: recorded lectures",
    marks: 5,
    statement:
      "Some people think that recorded video lectures can fully replace live teaching by a teacher, while others disagree. Write a paragraph of about 150-170 words expressing your opinion on whether recorded lectures can replace live classes. Support your view with reasons and an example.",
    answer: applied(
      "Concept: An opinion paragraph must state a clear stand, support it with reasons and an example, briefly answer the other side and end with a conclusion. The paragraph must stay within 150–170 words. Marks are given for: a clear opinion (1), relevant supporting reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      OPINION_STEPS,
      PARAGRAPH_MODELS.lectures,
      "(Word count: 154)",
    ),
    keywords: ["clear stand", "other side", "150–170 words", "Marks are given for"],
  },
  {
    id: "enparagraph-a4",
    topicId: "enparagraph",
    conceptId: "en-pa-compare",
    code: "A4",
    classification: "A",
    important: true,
    subtopic: "Comparison paragraph: library vs home",
    marks: 5,
    statement:
      "Write a paragraph of about 150-170 words based on the situation given below. Use examples to make your paragraph logical and detailed.\nCompare studying in the college library and studying at home. Describe the strengths, challenges, and your personal preference with clear reasons.",
    answer: applied(
      "Concept: A comparison paragraph must cover the strengths and challenges of both options in a balanced way and then give a clear personal preference with reasons. The paragraph must stay within 150–170 words. Marks are given for: comparison of strengths and challenges (2), a clear personal preference with reasons (1), logical development and examples (1), grammar, vocabulary and mechanics (1).",
      [
        "Make a quick table: strengths and challenges of the library, strengths and challenges of home.",
        "Open with a topic sentence saying both options have strengths and challenges.",
        "Describe the library first (strengths, example, challenges).",
        "Then describe home study using on the other hand to show contrast.",
        "State your preference with a clear reason, and add how you use the other option.",
        "Count the words (150–170) and check grammar.",
      ],
      PARAGRAPH_MODELS.library,
      "(Word count: 157)",
    ),
    keywords: ["strengths and challenges", "personal preference", "150–170 words", "Marks are given for"],
  },
  {
    id: "enparagraph-a5",
    topicId: "enparagraph",
    conceptId: "en-pa-opinion",
    code: "A5",
    classification: "A",
    important: true,
    subtopic: "Opinion paragraph: attendance",
    marks: 5,
    statement:
      "Some people feel that attendance in college classes should be compulsory, while others believe students should be free to decide. Write a paragraph of about 150-170 words giving your opinion, with reasons and an example.",
    answer: applied(
      "Concept: An opinion paragraph must state a clear stand, support it with reasons and an example, briefly answer the other side and end with a conclusion. The paragraph must stay within 150–170 words. Marks are given for: a clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      OPINION_STEPS,
      PARAGRAPH_MODELS.attendance,
      "(Word count: 157)",
    ),
    keywords: ["clear stand", "other side", "150–170 words", "Marks are given for"],
  },
  {
    id: "enparagraph-a6",
    topicId: "enparagraph",
    conceptId: "en-pa-topic",
    code: "A6",
    classification: "A",
    important: false,
    subtopic: "Topic paragraph: time management",
    marks: 5,
    statement: "Write a well-organised paragraph of 150-170 words on the topic “The Importance of Time Management for College Students”. Use at least one example.",
    answer: applied(
      "Concept: A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion. The paragraph must stay within 150–170 words. Marks are given for: relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      [
        "Note why time management matters in college (many tasks, no one to remind you).",
        "List benefits: work on time, less stress, better quality, time for rest.",
        "Choose one clear example (a weekly plan for a big project).",
        "Write a topic sentence, then the benefits in order with linking words.",
        "Mention what happens with poor planning, then conclude.",
        "Count the words (150–170) and proofread.",
      ],
      PARAGRAPH_MODELS.time,
      "(Word count: 156)",
    ),
    keywords: ["topic sentence", "150–170 words", "Marks are given for"],
  },
  {
    id: "enparagraph-a7",
    topicId: "enparagraph",
    conceptId: "en-pa-topic",
    code: "A7",
    classification: "A",
    important: false,
    subtopic: "Topic paragraph: English for engineers",
    marks: 5,
    statement: "Write a paragraph of 150-170 words on the topic “Why English Communication Skills Matter for Engineering Students”. Support your points with examples.",
    answer: applied(
      "Concept: A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion. The paragraph must stay within 150–170 words. Marks are given for: relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      [
        "List three areas where English helps: learning, placements and the workplace.",
        "Think of one example for learning (reading programming guides).",
        "Write the topic sentence, then one or two sentences for each area.",
        "Mention the problem caused by poor communication.",
        "Conclude with practical advice for students.",
        "Count the words (150–170) and check grammar.",
      ],
      PARAGRAPH_MODELS.english,
      "(Word count: 155)",
    ),
    keywords: ["topic sentence", "150–170 words", "Marks are given for"],
  },
];
