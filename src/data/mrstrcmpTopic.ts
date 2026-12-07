import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrstrcmpQuestions } from "./mrstrcmp";
import { PY, qc } from "./mrShared";

export const mrstrcmpTopics: Topic[] = [
  {
    id: "mrstrcmp",
    title: "Comparing Strings and Naming Variables",
    summary: "Python compares strings character by character using each character’s Unicode number (ord). The first difference decides; capitals come before small letters. Plus good names for variables.",
    counts: { total: 3, foundational: 1, applied: 2, important: 2 },
    concepts: [
      {
        id: "mr-str-ord",
        title: "ord() and the order of letters",
        summary: "Every letter has a number, and capital letters come before small letters.",
        demo: "mr-str-ord",
        definition: {
          term: "ord()",
          text: "ord() gives the Unicode number of a character. Capital letters ‘A’ to ‘Z’ are 65 to 90 and small letters ‘a’ to ‘z’ are 97 to 122. “Zebra” and “apple” differ at the first character: ord(‘Z’) = 90 and ord(‘a’) = 97. Since 90 < 97, “Zebra” < “apple” is True, even though Z comes after a in the alphabet.",
        },
        memory: [
          "ord(\"A\") = 65, ord(\"Z\") = 90, ord(\"a\") = 97, ord(\"z\") = 122.",
          "Every capital letter is smaller than every small letter.",
          "\"Zebra\" < \"apple\" → True, because 90 < 97.",
          "ord(character) → its Unicode number",
        ],
        syntax: 'print(ord("A"), ord("Z"), ord("a"), ord("z"))\nprint("Zebra" < "apple")',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Capital vs small letters",
            headers: ["", "Capital letters", "Small letters"],
            rows: [
              ["Range", "‘A’ to ‘Z’", "‘a’ to ‘z’"],
              ["ord values", "65 to 90", "97 to 122"],
              ["Which is smaller?", "Always smaller", "Always larger"],
            ],
            memory: "Capitals first: 65–90, then small letters 97–122.",
          },
        ],
        questionIds: ["mrstrcmp-f1"],
        searchTerms: ["ord", "Unicode", "65", "97", "Zebra", "apple", "capital letters"],
      },
      {
        id: "mr-str-rules",
        title: "String comparison rules and variable names",
        summary: "Compare words like a dictionary does: the first different letter decides.",
        demo: "mr-str-rules",
        definition: {
          term: "Lexicographic comparison",
          text: "Python compares strings lexicographically, from left to right, using the Unicode code point (ord value) of each character. The first position where the characters differ decides the result. If all compared characters are equal, the shorter string is smaller; if the lengths are also equal, the strings are equal. The comparison is case-sensitive.",
        },
        memory: [
          "\"apple\" < \"banana\" → True: ‘a’ (97) < ‘b’ (98).",
          "\"Zebra\" < \"apple\" → True: ‘Z’ (90) < ‘a’ (97).",
          "\"abc\" < \"abcd\" → True: all 3 characters match, and the shorter string is smaller.",
          "\"hello\" == \"Hello\" → False: ‘h’ (104) ≠ ‘H’ (72).",
          "Names: meaningful (total_marks), lowercase snake_case, start with a letter or underscore, never a digit.",
          "Do not use keywords or built-in names (list, str, sum) as variable names.",
          "first difference decides · shorter is smaller · case-sensitive",
        ],
        syntax: 'print("apple" < "banana")\nprint("Zebra" < "apple")\nprint("abc" < "abcd")\nprint("hello" == "Hello")',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Good and bad variable names",
            headers: ["Rule", "Good", "Avoid"],
            rows: [
              ["Meaningful / descriptive", "total_marks", "single letters (except loop counters)"],
              ["Lowercase snake_case", "total_marks", "mixed or unclear names"],
              ["Start with a letter or underscore", "marks1", "a digit at the start"],
              ["No keywords or built-in names", "word_list", "list, str, sum"],
            ],
            memory: "Clear, lowercase, snake_case, never a digit first, never a built-in name.",
          },
        ],
        questionIds: ["mrstrcmp-a1"],
        searchTerms: ["lexicographic", "compare strings", "case-sensitive", "shorter string", "naming variables", "snake_case", "best practices"],
      },
      {
        id: "mr-str-walk",
        title: "Comparing character by character",
        summary: "Move along both words together and stop at the first difference.",
        demo: "mr-str-walk",
        definition: {
          term: "Character-by-character comparison",
          text: "Walk through both strings with one index i, comparing the characters at the same position using their ord() values. Stop at the first position where they differ. If no position differs, the longer string is greater, and if the lengths are also the same, the strings are equal.",
        },
        memory: [
          "Loop only up to the shorter length: n = min(len(s1), len(s2)).",
          "apple vs apply → first mismatch at index 4: ‘e’ (101) vs ‘y’ (121), so apply is greater.",
          "No mismatch and same length → “Both strings are equal”.",
          "No mismatch but different lengths → the longer string is greater.",
        ],
        syntax: 'n = min(len(s1), len(s2))\ni = 0\nwhile i < n and ord(s1[i]) == ord(s2[i]):\n    i = i + 1',
        syntaxLabel: PY,
        questionIds: ["mrstrcmp-a2"],
        searchTerms: ["first mismatch", "character by character", "min(len(s1), len(s2))", "apple", "apply", "index 4"],
      },
    ],
    revision: [
      { label: "ord()", text: "A–Z = 65–90, a–z = 97–122.", conceptId: "mr-str-ord" },
      { label: "Zebra", text: "\"Zebra\" < \"apple\" is True: 90 < 97.", conceptId: "mr-str-ord" },
      { label: "Rule", text: "Left to right; the first difference decides; case-sensitive.", conceptId: "mr-str-rules" },
      { label: "Prefix", text: "\"abc\" < \"abcd\": all match, the shorter string is smaller.", conceptId: "mr-str-rules" },
      { label: "Names", text: "Meaningful, snake_case, no digit first, no keywords or built-in names.", conceptId: "mr-str-rules" },
      { label: "Walk", text: "apple vs apply: mismatch at index 4, apply is greater.", conceptId: "mr-str-walk" },
    ],
    quickCheck: [
      qc("mrstrcmp-qc1", "What does print(\"hello\" == \"Hello\") show?", ["False", "True", "Error", "hello"], 0, "Comparison is case-sensitive: ‘h’ (104) ≠ ‘H’ (72)."),
      qc("mrstrcmp-qc2", "Why is \"abc\" < \"abcd\" True?", ["All 3 characters match and the shorter string is smaller", "‘c’ < ‘d’", "Shorter strings are always smaller", "‘a’ is 97"], 0, "When every compared character matches, the shorter string is smaller."),
      qc("mrstrcmp-qc3", "Which is a good variable name?", ["total_marks", "2marks", "list", "sum"], 0, "It is meaningful and snake_case; the others start with a digit or reuse built-in names."),
    ],
    examTip: "For the character-by-character program, marks go to five parts: reading both strings, looping up to the shorter length, finding the first mismatch with ord(), deciding the greater string, and the equal / different-length cases.",
  },
];

checkTopics(mrstrcmpTopics, mrstrcmpQuestions);
