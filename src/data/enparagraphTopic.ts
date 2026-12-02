import type { Topic } from "../types";
import { enparagraphQuestions } from "./enparagraph";
import { checkTopics } from "./ennounsTopic";

const PATTERN = { heading: "Pattern", panel: "Pattern" };

export const enparagraphTopics: Topic[] = [
  {
    id: "enparagraph",
    title: "Paragraph and Opinion Writing",
    summary: "The three parts of a paragraph, linking words, and how to write topic, opinion and comparison paragraphs of 150–170 words, with how the marks are given.",
    counts: { total: 9, foundational: 2, applied: 7, important: 5 },
    concepts: [
      {
        id: "en-pa-parts",
        title: "Parts of a paragraph",
        summary: "A topic sentence states the main idea, supporting sentences explain it, and a concluding sentence sums it up.",
        demo: "en-pa-parts",
        definition: {
          term: "Paragraph",
          text: "A paragraph is a group of sentences about one main idea. Topic sentence: the first sentence that states the main idea. Supporting sentences: reasons, facts and examples that explain the main idea. Concluding sentence: the last sentence that sums up the idea.",
        },
        memory: [
          "Topic sentence — first; states the main idea: Exercise is important for students.",
          "Supporting sentences — reasons, facts and examples: It improves concentration; for example, …",
          "Concluding sentence — last; sums up: Therefore, every student should exercise daily.",
        ],
        syntax: "Topic sentence → Supporting sentences (reasons, example) → Concluding sentence",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Three parts of a paragraph",
            headers: ["Part", "Where", "Job", "Example"],
            rows: [
              ["Topic sentence", "First", "States the main idea", "Exercise is important for students."],
              ["Supporting sentences", "Middle", "Reasons, facts and examples that explain the main idea", "It improves concentration; for example, …"],
              ["Concluding sentence", "Last", "Sums up the idea", "Therefore, every student should exercise daily."],
            ],
            memory: "Say it, prove it, sum it up.",
          },
        ],
        questionIds: ["enparagraph-f1"],
        searchTerms: ["paragraph", "topic sentence", "supporting sentences", "concluding sentence", "main idea"],
      },
      {
        id: "en-pa-linking",
        title: "Linking words",
        summary: "Linking words connect ideas so the paragraph flows: Firstly lists, For example gives an example, However contrasts, Therefore concludes.",
        demo: "en-pa-linking",
        definition: {
          term: "Linking words (transition words)",
          text: "Linking words connect ideas and sentences so that a paragraph flows smoothly and the reader can follow the writer’s thinking.",
          syntax: "Phones are useful. However, they can distract students.",
        },
        memory: [
          "Firstly / Secondly — to list points in order.",
          "For example — to give an example.",
          "However — to show a contrast.",
          "Therefore — to show a result or conclusion.",
        ],
        syntax: "Firstly, …  Secondly, …  For example, …  However, …  Therefore, …",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Linking word and purpose",
            headers: ["Word", "Purpose"],
            rows: [
              ["Firstly / Secondly", "To list points in order"],
              ["For example", "To give an example"],
              ["However", "To show a contrast"],
              ["Therefore", "To show a result or conclusion"],
            ],
            memory: "List, show, turn, conclude.",
          },
        ],
        questionIds: ["enparagraph-f2"],
        searchTerms: ["linking words", "transition words", "firstly", "for example", "however", "therefore"],
      },
      {
        id: "en-pa-topic",
        title: "Topic paragraph",
        summary: "Explain one subject with a topic sentence, supporting points with examples, and a conclusion, in 150–170 words.",
        demo: "en-pa-topic",
        definition: {
          term: "Topic paragraph",
          text: "A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion. The paragraph must stay within 150–170 words.",
        },
        memory: [
          "List three or four points (benefits, reasons or areas).",
          "Think of one real example from student life.",
          "Start with a topic sentence; explain each point in order with linking words.",
          "End with a concluding sentence, then count the words (150–170).",
          "Topics in the bank: physical exercise (A1), time management (A6), English for engineers (A7).",
        ],
        syntax: "Topic sentence → point + example → point → point → conclusion (150–170 words)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "The three topic paragraphs",
            headers: ["Topic", "Points", "Example used"],
            rows: [
              ["Physical exercise (A1)", "Physical health, concentration and stress relief, discipline and teamwork", "A brisk walk or a sport in the evening; the college football team"],
              ["Time management (A6)", "Work on time, less stress, better quality, time for rest", "A weekly plan that divides a large project into small daily tasks"],
              ["English for engineers (A7)", "Learning, placements and the workplace", "A computer science student reading official programming guides"],
            ],
            memory: "One topic, three points, one example, one conclusion.",
          },
        ],
        questionIds: ["enparagraph-a1", "enparagraph-a6", "enparagraph-a7"],
        searchTerms: ["topic paragraph", "physical exercise", "time management", "english for engineers", "150-170 words"],
      },
      {
        id: "en-pa-opinion",
        title: "Opinion paragraph",
        summary: "State a clear stand, give reasons and an example, briefly answer the other side, and conclude.",
        demo: "en-pa-opinion",
        definition: {
          term: "Opinion paragraph",
          text: "An opinion paragraph must state a clear stand, support it with reasons and an example, briefly answer the other side and end with a conclusion. The paragraph must stay within 150–170 words.",
        },
        memory: [
          "Decide your stand clearly: agree, disagree or partly agree.",
          "Jot down two strong reasons and one real-life example.",
          "Start with a topic sentence that states your opinion.",
          "Use linking words such as Firstly, For example and However.",
          "Mention the other side briefly and answer it.",
          "End with a concluding sentence that restates your opinion.",
        ],
        syntax: "Opinion → reason 1 → reason 2 + example → other side + answer → conclusion",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "The three opinion paragraphs",
            headers: ["Topic", "Stand in the model", "Other side answered"],
            rows: [
              ["Smartphones (A2)", "Smartphones make students’ lives better when used wisely", "Stress and distraction come from careless use, not the device"],
              ["Recorded lectures (A3)", "Disagree: they cannot fully replace live teaching", "Recordings are useful as a support tool for revision"],
              ["Attendance (A5)", "Attendance should be compulsory, at least for first-year students", "Students are adults: a strict rule should allow leave"],
            ],
            memory: "Stand, reasons, example, other side, conclusion.",
          },
        ],
        questionIds: ["enparagraph-a2", "enparagraph-a3", "enparagraph-a5"],
        searchTerms: ["opinion paragraph", "smartphones", "recorded lectures", "attendance", "agree disagree", "other side"],
      },
      {
        id: "en-pa-compare",
        title: "Comparison paragraph",
        summary: "Cover the strengths and challenges of both options in a balanced way, then give a clear preference with reasons.",
        demo: "en-pa-compare",
        definition: {
          term: "Comparison paragraph",
          text: "A comparison paragraph must cover the strengths and challenges of both options in a balanced way and then give a clear personal preference with reasons. The paragraph must stay within 150–170 words.",
        },
        memory: [
          "Make a quick table: strengths and challenges of each option.",
          "Open with a topic sentence saying both options have strengths and challenges.",
          "Describe the first option (strengths, example, challenges).",
          "Then the second, using on the other hand to show contrast.",
          "State your preference with a clear reason, and add how you use the other option.",
        ],
        syntax: "Both have strengths and challenges → Option 1 → On the other hand, option 2 → I prefer … because …",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Library vs home (A4)",
            headers: ["", "College library", "Home"],
            rows: [
              ["Strengths", "Quiet, disciplined atmosphere; reference books, journals and free internet; others reading motivate you", "Comfortable and flexible; study late, take short breaks, save travel time"],
              ["Challenges", "Fixed timings, limited seats during exam weeks, no group discussion", "Distractions: television, mobile phones and family conversations"],
              ["In the model", "Preferred: the silent environment helps me concentrate", "Used for light revision and small assignments at night"],
            ],
            memory: "Balance both, then choose.",
          },
        ],
        questionIds: ["enparagraph-a4"],
        searchTerms: ["comparison paragraph", "library vs home", "strengths", "challenges", "preference", "on the other hand"],
      },
      {
        id: "en-pa-marks",
        title: "Word limit and how marks are given",
        summary: "Every paragraph must stay within 150–170 words. Content and examples carry most of the 5 marks.",
        demo: "en-pa-marks",
        definition: {
          term: "Marks for a paragraph (5)",
          text: "The paragraph must stay within 150–170 words. For a topic paragraph, marks are given for: relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
        },
        memory: [
          "Word limit: 150–170 words; count the words at the end.",
          "Topic paragraph: relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
          "Opinion paragraph: a clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
          "Comparison paragraph: comparison of strengths and challenges (2), a clear personal preference with reasons (1), logical development and examples (1), grammar, vocabulary and mechanics (1).",
        ],
        syntax: "150 ≤ words ≤ 170",
        syntaxLabel: { heading: "Word limit", panel: "Rule" },
        comparisons: [
          {
            title: "How the 5 marks are given",
            headers: ["Paragraph", "Marks"],
            rows: [
              ["Topic (A1)", "Relevant content and benefits (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)"],
              ["Topic (A6, A7)", "Relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)"],
              ["Opinion (A2, A3, A5)", "A clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1)"],
              ["Comparison (A4)", "Comparison of strengths and challenges (2), a clear personal preference with reasons (1), logical development and examples (1), grammar, vocabulary and mechanics (1)"],
            ],
            memory: "Content and examples carry 3 of the 5 marks.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["enparagraph-a1", "enparagraph-a2", "enparagraph-a4"],
        searchTerms: ["word limit", "150-170", "word count", "marks", "organisation and coherence", "grammar vocabulary mechanics"],
      },
    ],
    revision: [
      { label: "Paragraph", text: "A group of sentences about one main idea: topic sentence, supporting sentences, concluding sentence.", conceptId: "en-pa-parts" },
      { label: "Linking words", text: "Firstly/Secondly (list), For example (example), However (contrast), Therefore (result or conclusion).", conceptId: "en-pa-linking" },
      { label: "Topic paragraph", text: "Topic sentence, supporting points with examples, conclusion; 150–170 words.", conceptId: "en-pa-topic" },
      { label: "Opinion paragraph", text: "Clear stand, reasons and an example, answer the other side, conclusion.", conceptId: "en-pa-opinion" },
      { label: "Comparison paragraph", text: "Strengths and challenges of both in a balanced way, then a clear preference with reasons.", conceptId: "en-pa-compare" },
      { label: "Word limit", text: "Stay within 150–170 words, then count.", conceptId: "en-pa-marks" },
      { label: "Opinion marks", text: "Clear opinion (1), reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).", conceptId: "en-pa-marks" },
    ],
    quickCheck: [
      {
        id: "enparagraph-q1",
        prompt: "Which sentence states the main idea?",
        options: ["The topic sentence", "A supporting sentence", "The concluding sentence"],
        answer: 0,
        explanation: "Topic sentence: the first sentence that states the main idea.",
      },
      {
        id: "enparagraph-q2",
        prompt: "Which linking word shows a contrast?",
        options: ["Therefore", "However", "For example"],
        answer: 1,
        explanation: "However — to show a contrast.",
      },
      {
        id: "enparagraph-q3",
        prompt: "What is the word limit for the paragraphs in this topic?",
        options: ["100–120", "150–170", "200–250"],
        answer: 1,
        explanation: "The paragraph must stay within 150–170 words.",
      },
      {
        id: "enparagraph-q4",
        prompt: "An opinion paragraph should also…",
        options: ["Mention the other side briefly and answer it", "Avoid giving any example", "List only facts"],
        answer: 0,
        explanation: "It must state a clear stand, give reasons and an example, briefly answer the other side and conclude.",
      },
      {
        id: "enparagraph-q5",
        prompt: "In a comparison paragraph, which phrase introduces the second option?",
        options: ["On the other hand", "Firstly", "In conclusion"],
        answer: 0,
        explanation: "Then describe home study using on the other hand to show contrast.",
      },
      {
        id: "enparagraph-q6",
        prompt: "In an opinion paragraph, “relevant reasons and examples” carries…",
        options: ["1 mark", "2 marks", "3 marks"],
        answer: 1,
        explanation: "A clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).",
      },
    ],
  },
];

checkTopics(enparagraphTopics, enparagraphQuestions);
