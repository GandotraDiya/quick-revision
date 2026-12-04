import type { Topic } from "../types";
import { dprefixQuestions } from "./dprefix";
import { checkTopics } from "./ennounsTopic";
import { PSEUDO, qc } from "./daaShared";

export const dprefixTopics: Topic[] = [
  {
    id: "dprefix",
    title: "Prefix Sum, Sliding Window and Two Pointers",
    summary: "Answer range sums in O(1) with prefix and suffix sums, slide a fixed-size window in O(n), and move two pointers through a sorted array instead of checking every pair.",
    counts: { total: 15, foundational: 7, applied: 8, important: 0 },
    concepts: [
      {
        id: "daa-p-prefix",
        title: "Prefix sum array and range queries",
        summary: "Problem: many range-sum queries on one array. Idea: store running totals once, prefix[i] = sum of arr[0..i]. A range sum is then the difference of two totals: O(n) to build, O(1) per query.",
        demo: "daa-p-prefix",
        definition: {
          term: "Prefix sum array",
          text: "A prefix sum array stores at index i the sum of arr[0..i]. Each cell reuses the one before it, prefix[i] = prefix[i-1] + arr[i], so the whole array is built in one pass. A range l..r is “everything up to r” minus “everything before l”, so Sum(l, r) = prefix[r] − prefix[l−1]: the shared start cancels and only arr[l..r] is left.",
          syntax: "Sum(l, r) = prefix[r] − prefix[l−1]",
        },
        deeper:
          "Why it is correct: prefix[r] = arr[0] + … + arr[l−1] + arr[l] + … + arr[r], and prefix[l−1] = arr[0] + … + arr[l−1]. Subtracting removes exactly the first l elements, leaving arr[l] + … + arr[r]. Why it is faster: looping over a range costs up to n additions, and it is paid again for every query, so q queries cost O(n·q). Prefix sums pay n − 1 additions once and then 1 subtraction per query, O(n + q). For n = q = 10⁵ that is about 10¹⁰ steps against 2 × 10⁵. The trade-off is O(n) extra space for the prefix array, and it only works while the array does not change.",
        memory: [
          "Complexity: O(n) to build (one addition per cell), O(1) per query (one subtraction).",
          "Why: prefix[r] − prefix[l−1] cancels the shared part arr[0..l−1].",
          "arr = [3, 1, 4, 2] → prefix = [3, 4, 8, 10].",
          "arr = [4, 2, 7, 1, 5, 3] → prefix = [4, 6, 13, 14, 19, 22]. Sum(1, 3) = 14 − 4 = 10. Sum(2, 5) = 22 − 6 = 16.",
          "When l = 0, Sum(0, r) is just prefix[r].",
          "For [5, 2, 6, 1] the prefix array is [5, 7, 13, 14]; [14, 9, 7, 1] is the suffix array.",
        ],
        syntax: "prefix[0] = arr[0]\nfor i = 1 to n-1:\n    prefix[i] = prefix[i-1] + arr[i]\nSum(l, r) = prefix[r] - (l > 0 ? prefix[l-1] : 0)",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "q range-sum queries: looping vs prefix sums",
            headers: ["", "Loop over each range", "Prefix sum array"],
            rows: [
              ["Per query", "O(n)", "O(1)"],
              ["Set-up", "None", "O(n) to build once"],
              ["q queries", "O(n·q)", "O(n + q)"],
              ["n = 10⁵, q = 10⁵", "about 10¹⁰ steps", "about 2 × 10⁵ steps"],
            ],
            memory: "Many queries on one array: build prefix[] once.",
          },
        ],
        questionIds: ["dprefix-q1", "dprefix-q4", "dprefix-q5", "dprefix-q8"],
        searchTerms: ["prefix sum", "range sum", "range query", "Sum(l, r)", "prefix[r] − prefix[l−1]", "O(n + q)"],
      },
      {
        id: "daa-p-suffix",
        title: "Suffix sum array",
        summary: "The mirror of prefix sums: suffix[i] is the sum of arr[i..n-1]. Each cell reuses the one to its right, so it is built from the right in O(n), and a range sum is again one subtraction, O(1).",
        demo: "daa-p-suffix",
        definition: {
          term: "Suffix sum array",
          text: "A suffix sum array stores, at each index i, the sum of arr[i..n-1]. It is built from the right because suffix[i] = suffix[i+1] + arr[i] needs the cell on its right first. A range l..r is “everything from l to the end” minus “everything after r”, so Sum(l, r) = suffix[l] − suffix[r+1]: the shared tail cancels.",
          syntax: "Sum(l, r) = suffix[l] − suffix[r+1]",
        },
        memory: [
          "Complexity: building O(n) (one addition per cell); each query O(1) (one subtraction).",
          "Why: suffix[l] − suffix[r+1] cancels the shared tail arr[r+1..n-1].",
          "Build from the right: suffix[n-1] = arr[n-1], then i = n-2 down to 0.",
          "arr = [2, 4, 1, 3] → suffix = [10, 8, 4, 3].",
          "Sum(1, 2) = suffix[1] − suffix[3] = 8 − 3 = 5.",
          "When r = n-1, Sum(l, r) is just suffix[l].",
        ],
        syntax: "suffix[n-1] = arr[n-1]\nfor i = n-2 down to 0:\n    suffix[i] = suffix[i+1] + arr[i]\n\nSum(l, r) = suffix[l] - (r < n-1 ? suffix[r+1] : 0)",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Prefix sums vs suffix sums",
            headers: ["", "Prefix sum", "Suffix sum"],
            rows: [
              ["Stores at index i", "Sum of arr[0..i]", "Sum of arr[i..n-1]"],
              ["Built", "Left to right", "Right to left"],
              ["Range sum", "prefix[r] − prefix[l−1]", "suffix[l] − suffix[r+1]"],
              ["For [5, 2, 6, 1]", "[5, 7, 13, 14]", "[14, 9, 7, 1]"],
            ],
            memory: "Prefix runs from the start; suffix runs to the end.",
          },
        ],
        questionIds: ["dprefix-q10"],
        searchTerms: ["suffix sum", "suffix[i]", "arr[i..n-1]", "suffix[l] − suffix[r+1]"],
      },
      {
        id: "daa-p-equil",
        title: "Equilibrium index with a running prefix sum",
        summary: "Find an index whose left sum equals its right sum. Keep leftSum as a running total; the right side is never added up, because it is just total − leftSum − a[i]. One pass, O(n), instead of O(n²).",
        demo: "daa-p-equil",
        definition: {
          term: "Equilibrium index",
          text: "An index where the sum of elements on its left equals the sum on its right (a[i] itself is on neither side). Every element is left of i, at i, or right of i, so leftSum + a[i] + rightSum = total. Rearranged, rightSum = total − leftSum − a[i]: once total is known, the right side costs two subtractions instead of a loop.",
          syntax: "rightSum = total − leftSum − a[i]",
        },
        deeper:
          "Naive method: for every i, add up the left side and the right side from scratch. That is about n additions per index, O(n²) in all. The running-sum method adds each element to leftSum exactly once as the pivot passes it, and gets rightSum from the total, so it is one pass for the total plus one pass for the pivot: O(n) time and O(1) extra space. It is correct because the identity leftSum + a[i] + rightSum = total holds at every i, and every index is tried in order, so the first balancing index is returned and −1 only when none balances.",
        memory: [
          "Complexity: O(n) time, O(1) extra space; adding both sides afresh at every i would be O(n²).",
          "a = [1, 3, 5, 2, 2], total = 13.",
          "i = 2: leftSum = 4, rightSum = 13 − 4 − 5 = 4 → equilibrium index 2.",
          "a[i] itself is on neither side.",
          "If no index balances, return -1.",
        ],
        syntax: "total = sum of all elements; leftSum = 0\nfor i = 0 to n-1:\n    rightSum = total - leftSum - a[i]\n    if leftSum == rightSum: return i\n    leftSum = leftSum + a[i]\nreturn -1",
        syntaxLabel: PSEUDO,
        questionIds: ["dprefix-q9"],
        searchTerms: ["equilibrium index", "leftSum", "rightSum", "total − leftSum − a[i]", "running prefix sum"],
      },
      {
        id: "daa-p-window",
        title: "Sliding window of fixed size k",
        summary: "For every block of k consecutive elements: neighbouring blocks share k − 1 elements, so slide the block one step by adding the element that enters and removing the one that leaves. O(n) instead of O(n·k).",
        demo: "daa-p-window",
        definition: {
          term: "Sliding window",
          text: "A sliding window keeps a block of k consecutive elements and moves it one step at a time. Two neighbouring windows differ in only two elements, so the new sum is the old sum + the element entering − the element leaving, instead of re-adding all k. It is used for contiguous subarrays of fixed size k (maximum, minimum or count of window sums).",
          syntax: "window = window + a[i] − a[i−k]",
        },
        deeper:
          "Why the update is correct: if window = a[i−k] + … + a[i−1], then window + a[i] − a[i−k] = a[i−k+1] + … + a[i], which is exactly the next window. The loop produces all n − k + 1 windows, so the max, min or count is taken over every window; sliding saves work but never skips a window. Cost: k additions for the first window, then 2 operations for each of the other n − k windows, so O(n). The brute force re-adds k elements for each of the n − k + 1 windows, O(n·k). For n = 10⁵ and k = 10³ that is about 10⁸ steps against 2 × 10⁵.",
        memory: [
          "Complexity: O(n) time, O(1) extra space; the brute force is O(n·k) because it re-adds k elements per window.",
          "Why: neighbouring windows share k − 1 elements, so only the one entering and the one leaving change.",
          "[2, 1, 5, 1, 3, 2], k = 3: window sums 8, 7, 9, 6 → maximum = 9 (elements 5, 1, 3).",
          "[4, 2, 7, 1, 3], k = 2: windows 6, 9, 8, 4 → minimum sum = 4 (elements 1 and 3).",
          "[3, 1, 4, 2, 5], k = 3, T = 9: sums 8, 7, 11 → count = 1.",
          "Window sum of [5, 1, 3] becomes [1, 3, 6] by sum = 9 + 6 − 5 = 10.",
        ],
        syntax: "window = sum of a[0..k-1]; best = window\nfor i = k to n-1:\n    window = window + a[i] - a[i-k]\n    best = min(best, window)\nreturn best",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Brute force vs sliding window",
            headers: ["", "Brute force", "Sliding window"],
            rows: [
              ["Each window", "Re-add all k elements", "Add the new one, remove the old one"],
              ["Time", "O(n·k)", "O(n)"],
              ["Extra space", "O(1)", "O(1)"],
            ],
            memory: "+ new, − old: two operations per slide.",
          },
        ],
        questionIds: ["dprefix-q2", "dprefix-q6", "dprefix-q12", "dprefix-q14"],
        searchTerms: ["sliding window", "window sum", "k consecutive", "maximum sum", "minimum sum", "count windows", "O(n·k)"],
      },
      {
        id: "daa-p-pair",
        title: "Two pointers on a sorted array: pair sum",
        summary: "Find two values that add up to S in a sorted array. Start l at the left end and r at the right end. Too small → move l right; too big → move r left. Each move rules out one value for good, so one pass, O(n), replaces checking all O(n²) pairs.",
        demo: "daa-p-pair",
        definition: {
          term: "Two-pointer pair sum",
          text: "In a sorted array, put l at the smallest value and r at the largest. If a[l] + a[r] < S, then a[l] is too small even with the largest partner, so move l right. If a[l] + a[r] > S, then a[r] is too big even with the smallest partner, so move r left. Sorting is what makes each move safe: no possible pair is ever skipped.",
          syntax: "sum < S → l = l + 1;  sum > S → r = r − 1",
        },
        deeper:
          "Correctness argument: a value is thrown away only when it cannot be part of any pair with sum S. When sum < S, every remaining partner of a[l] is at most a[r], so a[l] + (any partner) ≤ a[l] + a[r] < S. When sum > S, every remaining partner of a[r] is at least a[l], so a[r] + (any partner) ≥ a[l] + a[r] > S. So if a valid pair exists, neither of its values is ever dropped, and the pointers must meet it before they meet each other. Cost: every step moves l or r one place inwards, so there are at most n − 1 steps: O(n). Two nested loops check n(n − 1)/2 pairs: for n = 1000 that is 499,500 checks against at most 999. If the array is not sorted, sorting first costs O(n log n), which is still better than O(n²).",
        memory: [
          "Complexity: O(n) time, O(1) extra space (at most n − 1 pointer moves).",
          "Condition: the array must be sorted, otherwise a move can skip the answer.",
          "Why: too small → a[l] fails even with the biggest partner; too big → a[r] fails even with the smallest.",
          "Checking every pair is O(n²); for n = 1000, about 500,000 pair checks vs at most 999 pointer moves.",
          "a = [1, 3, 4, 6, 9], S = 10: 1 + 9 = 10 → pair (1, 9) found in the first step.",
        ],
        syntax: "l = 0; r = n-1\nwhile l < r:\n    sum = a[l] + a[r]\n    if sum == S: return (a[l], a[r])\n    else if sum < S: l = l + 1\n    else: r = r - 1\nreturn not found",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Nested loops vs two pointers",
            headers: ["", "Check every pair", "Two pointers"],
            rows: [
              ["How", "Two nested loops", "One pointer at each end, moving inwards"],
              ["Time", "O(n²)", "O(n)"],
              ["Extra space", "O(1)", "O(1)"],
              ["n = 1000", "about 500,000 pair checks", "at most 999 pointer moves"],
              ["Needs a sorted array", "No", "Yes"],
            ],
            memory: "Sorted array + pair sum → two pointers.",
          },
        ],
        questionIds: ["dprefix-q3", "dprefix-q7", "dprefix-q15"],
        searchTerms: ["two pointers", "pair sum", "sorted array", "left pointer", "right pointer", "O(n²)"],
      },
      {
        id: "daa-p-inplace",
        title: "Two pointers in place: remove duplicates, reverse",
        summary: "Change the array without a second array. Remove duplicates: fast scans ahead and slow marks the end of the unique part. Reverse: swap mirror pairs from the two ends inwards. Both O(n) time, O(1) extra space.",
        demo: "daa-p-inplace",
        definition: {
          term: "In-place two pointers",
          text: "In a sorted array, copies of a value sit next to each other, so a value is new exactly when it differs from the last value kept, a[slow]. A fast pointer scans ahead and each new value is copied to a[slow + 1]; a[0..slow] always holds the unique values so far. To reverse, note that index i must end up at n − 1 − i: swap a[l] with its mirror a[r], then move both pointers inwards until they meet.",
        },
        deeper:
          "Remove duplicates is correct because of an invariant: after every step, a[0..slow] holds each value seen so far exactly once, in order. A copy never destroys unread data, because slow never passes fast. It needs a sorted array: on [1, 2, 1] the second 1 differs from a[slow] = 2 and would be kept. Reverse is correct because, before each swap, everything outside l..r is already in its final place; each swap fixes one more mirror pair, and stopping when l ≥ r means no pair is swapped twice (which would undo it). Both scan the array once, O(n), and use only a couple of index variables, O(1) extra space, compared with O(n) for building a new array.",
        memory: [
          "Complexity: O(n) time, O(1) extra space (both algorithms).",
          "Why compare only with a[slow]: the array is sorted, so a repeat can only be a repeat of the last value kept.",
          "a = [1, 1, 2, 3, 3, 3, 4] → first 4 positions become [1, 2, 3, 4]; returns 4.",
          "Remove duplicates returns slow + 1, the number of unique elements.",
          "Reverse [10, 20, 30, 40, 50]: swap 10↔50, swap 20↔40, l = r = 2 stops → [50, 40, 30, 20, 10].",
        ],
        syntax: "if n == 0: return 0\nslow = 0\nfor fast = 1 to n-1:\n    if a[fast] != a[slow]:\n        slow = slow + 1\n        a[slow] = a[fast]\nreturn slow + 1\n\nl = 0; r = n-1\nwhile l < r:\n    swap a[l] and a[r]\n    l = l + 1; r = r - 1",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "The two in-place patterns",
            headers: ["", "Remove duplicates", "Reverse"],
            rows: [
              ["Pointers", "slow and fast, both from the left", "l from the left, r from the right"],
              ["Moves", "fast every step; slow only on a new value", "Both every step, inwards"],
              ["Stops", "fast reaches the end", "l meets r"],
              ["Example", "[1, 1, 2, 3, 3, 3, 4] → 4 unique", "[10, …, 50] → [50, …, 10]"],
            ],
            memory: "Same direction: slow/fast. Opposite ends: l/r.",
          },
        ],
        questionIds: ["dprefix-q11", "dprefix-q13"],
        searchTerms: ["remove duplicates", "in place", "slow pointer", "fast pointer", "reverse array", "swap"],
      },
    ],
    revision: [
      { label: "Prefix", text: "prefix[i] = prefix[i-1] + arr[i]; Sum(l, r) = prefix[r] − prefix[l−1].", conceptId: "daa-p-prefix" },
      { label: "Queries", text: "Looping O(n·q) vs prefix sums O(n + q).", conceptId: "daa-p-prefix" },
      { label: "Suffix", text: "suffix[i] = suffix[i+1] + arr[i]; [2, 4, 1, 3] → [10, 8, 4, 3].", conceptId: "daa-p-suffix" },
      { label: "Equilibrium", text: "rightSum = total − leftSum − a[i]; [1, 3, 5, 2, 2] → index 2.", conceptId: "daa-p-equil" },
      { label: "Window", text: "window = window + a[i] − a[i−k]; O(n) instead of O(n·k).", conceptId: "daa-p-window" },
      { label: "Window sums", text: "[2, 1, 5, 1, 3, 2], k = 3 → 8, 7, 9, 6; max 9.", conceptId: "daa-p-window" },
      { label: "Pair sum", text: "Sorted array: too small → l right; too big → r left. O(n).", conceptId: "daa-p-pair" },
      { label: "In place", text: "Duplicates: slow/fast, return slow + 1. Reverse: swap a[l], a[r] until l meets r.", conceptId: "daa-p-inplace" },
    ],
    quickCheck: [
      qc("dprefix-qc1", "Using prefix = [2, 5, 9, 14], Sum(1, 3) equals:", ["14", "12", "9", "7"], 1, "Sum(1, 3) = prefix[3] − prefix[0] = 14 − 2 = 12."),
      qc("dprefix-qc2", "The sliding window technique on fixed size k gives a time complexity of:", ["O(n·k)", "O(n)", "O(k)", "O(n²)"], 1, "Each slide only adds the new element and removes the old one, so one pass over the array is O(n). Re-adding k elements every time is the O(n·k) brute force."),
      qc("dprefix-qc3", "In the two-pointer pair-sum method, if a[l] + a[r] < S, we:", ["Decrease r", "Increase l", "Stop", "Swap a[l] and a[r]"], 1, "The sum is too small. In a sorted array, moving the left pointer right picks a larger a[l], so the sum increases."),
    ],
  },
];

checkTopics(dprefixTopics, dprefixQuestions);
