import type { Topic } from "../types";
import { paperQuestion } from "./paper";

export const dsaQuestions = [
  paperQuestion({
    id: "dsa-q1",
    topicId: "hashing",
    conceptId: "hash-table",
    code: "Q1",
    level: "L1",
    marks: 3,
    subtopic: "Hashing basics",
    statement: "Define a hash function and a hash table. State three properties of a good hash function.",
    keywords: ["hash function", "hash table", "uniform"],
    answer: [
      {
        kind: "text",
        text: "A hash function h(k) maps a key k to an integer index in a fixed range 0 … m−1. A hash table is an array of m slots in which a key (and its value) is stored at index h(k), giving average O(1) insert, search and delete.",
      },
      {
        kind: "bullets",
        items: [
          "Uniform distribution – keys spread evenly across all slots, minimising collisions.",
          "Deterministic and fast – the same key always gives the same index and the computation is cheap (O(1)).",
          "Uses the whole key – all parts of the key influence the result, so similar keys (e.g., 1001, 1002) do not cluster into the same slots.",
        ],
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q2",
    topicId: "hashing",
    conceptId: "hash-division",
    code: "Q2",
    level: "L3",
    marks: 3,
    subtopic: "Division method",
    statement:
      "Using the division method with table size m = 13, compute the hash values of the keys 1234, 5678 and 91011. Why is a prime table size preferred in this method?",
    keywords: ["division", "mod 13", "prime"],
    answer: [
      { kind: "text", text: "h(k) = k mod 13" },
      {
        kind: "bullets",
        items: [
          "1234 = 13 × 94 + 12 → h(1234) = 12",
          "5678 = 13 × 436 + 10 → h(5678) = 10",
          "91011 = 13 × 7000 + 11 → h(91011) = 11",
        ],
      },
      {
        kind: "text",
        text: "A prime m (not close to a power of 2 or 10) is preferred because with a composite m (e.g., 10 or 16) the hash depends only on the last digits/bits of the key, so keys sharing a suffix collide heavily. A prime spreads such patterned keys more uniformly.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q3",
    topicId: "hashing",
    conceptId: "hash-midsquare",
    code: "Q3",
    level: "L3",
    marks: 3,
    subtopic: "Mid-square method",
    statement:
      "Apply the mid-square method to keys 47 and 89 for a table of size 100 (take the middle two digits of the square). What weakness of the division method does mid-square reduce?",
    keywords: ["mid-square", "47", "89"],
    answer: [
      {
        kind: "bullets",
        items: [
          "47² = 2209 → digits 2 2 0 9 → middle two digits 20 → h(47) = 20",
          "89² = 7921 → digits 7 9 2 1 → middle two digits 92 → h(89) = 92",
        ],
      },
      {
        kind: "text",
        text: "Because the middle digits of a square depend on all the digits of the key, mid-square reduces the division method's weakness that the hash depends mostly on the key's low-order digits, so keys with the same last digits are less likely to collide.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q4",
    topicId: "hashing",
    conceptId: "hash-multiply",
    code: "Q4",
    level: "L3",
    marks: 5,
    subtopic: "Multiplication method",
    statement:
      "Using the multiplication method with m = 16 and A = 0.618, compute h(200) and h(57). Explain the role of the constant A and why the method is less sensitive to the choice of m than the division method.",
    keywords: ["multiplication", "0.618", "fractional"],
    answer: [
      { kind: "text", text: "h(k) = ⌊ m × frac(k × A) ⌋" },
      {
        kind: "bullets",
        items: [
          "k = 200: 200 × 0.618 = 123.6 → fractional part 0.6 → 16 × 0.6 = 9.6 → h(200) = 9",
          "k = 57: 57 × 0.618 = 35.226 → fractional part 0.226 → 16 × 0.226 = 3.616 → h(57) = 3",
        ],
      },
      {
        kind: "text",
        text: "A is a constant in (0, 1). Multiplying by A and keeping only the fractional part scrambles the key so that the pattern of the original digits is lost before scaling to the table size. Knuth's suggestion A ≈ (√5 − 1)/2 ≈ 0.618 gives a particularly even spread. The distribution is decided by the fractional part (by A), and m only scales that fraction to a slot number, so m can be a power of 2 without the clustering that a power-of-2 m causes in the division method.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q5",
    topicId: "hashing",
    conceptId: "hash-collisions",
    code: "Q5",
    level: "L2",
    marks: 3,
    subtopic: "Collisions",
    statement: "What is a collision in hashing? Briefly describe two strategies for handling collisions.",
    keywords: ["collision", "chaining", "open addressing"],
    answer: [
      {
        kind: "text",
        text: "A collision occurs when two different keys hash to the same index, h(k1) = h(k2), so both cannot be stored in the same slot.",
      },
      {
        kind: "bullets",
        items: [
          "Separate chaining – each slot holds a linked list of all keys that hash there. Insert appends to the list; search scans that slot's list. The table never fills, but uses extra pointer memory.",
          "Open addressing – all keys live inside the array. On a collision, probe other slots until an empty one is found: linear probing (h+1, h+2, …), quadratic probing (h+1², h+2², …) or double hashing (h1 + i·h2). No extra memory, but performance drops as the table fills.",
        ],
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q6",
    topicId: "prefix",
    conceptId: "prefix-sum",
    code: "Q6",
    level: "L3",
    marks: 5,
    subtopic: "Prefix sum",
    statement:
      "For arr = [3, −1, 4, 2, −5, 6], construct the prefix-sum array and use it to find the sum of the elements from index 2 to index 4 (inclusive). State the time complexity of building the prefix array and of answering each range-sum query afterwards, and explain why the prefix array needs O(n) extra space.",
    keywords: ["prefix", "range sum"],
    answer: [
      { kind: "text", text: "prefix[i] = arr[0] + … + arr[i]. prefix = [3, 2, 6, 8, 3, 9]." },
      { kind: "text", text: "Sum(l..r) = prefix[r] − prefix[l−1] (or prefix[r] when l = 0). Sum(2..4) = prefix[4] − prefix[1] = 3 − 2 = 1. Check: 4 + 2 + (−5) = 1." },
      {
        kind: "bullets",
        items: [
          "Building the prefix array: one pass → O(n) time.",
          "Each query afterwards: one subtraction → O(1).",
          "Space: every index must remember its own cumulative total, because a query can ask for any l, r. That is an array of size n, O(n) extra space, the trade-off that buys O(1) queries.",
        ],
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q7",
    topicId: "prefix",
    conceptId: "prefix-longest",
    code: "Q7",
    level: "L2",
    marks: 3,
    subtopic: "Longest subarray with sum k",
    statement:
      "Compare the brute-force and the optimised brute-force approaches for finding the longest subarray with sum k. Why is the optimised version O(n²) instead of O(n³)?",
    keywords: ["longest subarray", "brute force"],
    answer: [
      {
        kind: "text",
        text: "Brute force: for every pair (i, j), compute the sum of arr[i..j] with a third loop, and if it equals k update max = max(max, j − i + 1). Three nested loops → O(n³).",
      },
      {
        kind: "text",
        text: "Optimised brute force: fix i, then extend j from i to n−1 while maintaining a running sum += arr[j]. The sum of arr[i..j] is obtained in O(1) from the previous j, so the third loop disappears. Two loops → O(n²), O(1) extra space. The three variables are max (best length), sum (running total) and len (j − i + 1).",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q8",
    topicId: "prefix",
    conceptId: "prefix-longest",
    code: "Q8",
    level: "L3",
    marks: 5,
    subtopic: "Longest subarray with sum k – hashing",
    statement:
      "Using the prefix-sum + hash-map technique, find the length of the longest subarray with sum k = 3 in arr = [1, 2, 3, 1, 1, 1, 1, 4, 2, 3]. Show the trace.",
    keywords: ["hash map", "prefix", "k = 3"],
    answer: [
      {
        kind: "text",
        text: "Keep running prefix sum P. If P == k, the whole array so far is a candidate (length i+1). If P − k was seen earlier at index j, then arr[j+1..i] sums to k, length i − j. Store only the first occurrence of each prefix.",
      },
      {
        kind: "text",
        text: "The trace reaches P = 3 at i = 1 (length 2), then later lengths 3 at i = 5 (prefix 9, 6 was at index 2) and i = 6. Longest length = 3 (indices 3–5: 1 + 1 + 1). Time O(n), space O(n).",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q9",
    topicId: "prefix",
    conceptId: "prefix-twosum",
    code: "Q9",
    level: "L3",
    marks: 5,
    subtopic: "Two Sum – hashing",
    statement:
      "Trace the hash-map Two Sum algorithm on arr = [6, 3, 8, 11, 2] with target K = 10 and report the indices returned. Why does the algorithm check for the complement before inserting the current element?",
    keywords: ["two sum", "complement"],
    answer: [
      {
        kind: "text",
        text: "For each element x at index i: complement c = K − x; if c is in the map, return (map[c], i); otherwise store x → i.",
      },
      {
        kind: "text",
        text: "i = 0..3 store 6, 3, 8, 11. At i = 4, x = 2, c = 8, which is in the map at 2, so return (2, 4). Check: 8 + 2 = 10. One pass → O(n) time, O(n) space.",
      },
      {
        kind: "text",
        text: "Check before insert: if the current element were inserted first, then for K = 10 and x = 5 the complement 5 would be found at the same index, wrongly using one element twice. Checking first keeps the two indices distinct.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q10",
    topicId: "prefix",
    conceptId: "prefix-twosum",
    code: "Q10",
    level: "L3",
    marks: 5,
    subtopic: "Two Sum with negatives",
    statement:
      "Apply the hash-map Two Sum method to arr = [−4, 7, −1, 5, 3] with K = 2. Does the presence of negative numbers require any change to the algorithm? Compare with the brute-force approach for N ≤ 1000.",
    keywords: ["negatives", "two sum"],
    answer: [
      { kind: "text", text: "The map stores −4, 7, −1, 5. At the last element 3, complement = −1, found at index 2. Return (2, 4). Check: −1 + 3 = 2." },
      {
        kind: "text",
        text: "No change is needed: the map stores integer keys, and K − x works for negative x or negative K.",
      },
      {
        kind: "text",
        text: "Brute force checks all pairs → about N²/2 ≈ 500,000 comparisons for N = 1000, O(n²) time, O(1) space. The hash-map method does about 1000 map operations, O(n) time, O(n) space.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q11",
    topicId: "lists",
    conceptId: "list-node",
    code: "Q11",
    level: "L1",
    marks: 3,
    subtopic: "Linked list basics",
    statement:
      "Write the structure of a node in a singly linked list (C++). What is the purpose of a constructor Node(int value) that sets next to nullptr, and what does the head pointer represent?",
    keywords: ["node", "nullptr", "head"],
    answer: [
      {
        kind: "code",
        code: "class Node {\npublic:\n  int data;\n  Node* next;\n  Node(int value) {\n    data = value;\n    next = nullptr;\n  }\n  Node(int value, Node* address) {\n    data = value;\n    next = address;\n  }\n};",
      },
      {
        kind: "text",
        text: "Node(int value) creates an isolated node holding value whose link is nullptr, so a freshly created node never points to garbage memory. head is a pointer to the first node. Traversal starts at head, and head == nullptr means the list is empty. Losing head means losing the entire list.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q12",
    topicId: "lists",
    conceptId: "list-build",
    code: "Q12",
    level: "L3",
    marks: 5,
    subtopic: "Linked list creation and traversal",
    statement:
      "Show how the array [10, 20, 30] is converted into a singly linked list, then write the traversal that prints the elements and counts the nodes. What is the time complexity of traversal?",
    keywords: ["arrayToLL", "traverse", "O(n)"],
    answer: [
      {
        kind: "text",
        text: "head → [10], then link 10 → 20, then 20 → 30. Result: 10 → 20 → 30 → NULL.",
      },
      {
        kind: "code",
        code: "int traverse(Node* head) {\n  int count = 0;\n  Node* temp = head;\n  while (temp != nullptr) {\n    cout << temp->data << \" \";\n    count++;\n    temp = temp->next;\n  }\n  return count;\n}",
      },
      { kind: "text", text: "Traversal visits each node once → O(n) time, O(1) extra space. The count returned for [10, 20, 30] is 3." },
    ],
  }),
  paperQuestion({
    id: "dsa-q13",
    topicId: "lists",
    conceptId: "list-delete-head",
    code: "Q13",
    level: "L3",
    marks: 5,
    subtopic: "Deletion at head",
    statement:
      "For the list 7 → 14 → 21, demonstrate deletion of the first node step by step. Give the code, explain why a temporary pointer is needed, and state how you would handle (a) an empty list and (b) a single-node list.",
    keywords: ["deleteHead", "temp"],
    answer: [
      {
        kind: "code",
        code: "Node* deleteHead(Node* head) {\n  if (head == nullptr) return head;\n  Node* temp = head;\n  head = head->next;\n  delete temp;\n  return head;\n}",
      },
      {
        kind: "text",
        text: "Trace on 7 → 14 → 21: temp points at 7, head moves to 14, delete temp frees 7. Result: 14 → 21. temp is needed because after head moves, nothing else points at the old first node; without temp its memory cannot be freed. (a) Empty list: return immediately. (b) Single node: head becomes nullptr and the old node is deleted. Complexity O(1).",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q14",
    topicId: "lists",
    conceptId: "list-delete-head",
    code: "Q14",
    level: "L2",
    marks: 3,
    subtopic: "Head vs tail deletion",
    statement:
      "Why is deleting the first node of a singly linked list O(1) while deleting the last node is O(n)? How could the tail deletion be made O(1)?",
    keywords: ["tail", "doubly"],
    answer: [
      {
        kind: "text",
        text: "Deleting the first node needs only the head pointer: move head forward and free the old node — O(1). Deleting the last node requires the second-last node so its next can be set to NULL. A singly linked node has no backward link, so the walk from head is O(n). Tail deletion is O(1) with a doubly linked list (each node has prev) together with a maintained tail pointer. A tail pointer alone is not enough in a singly linked list.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q15",
    topicId: "lists",
    conceptId: "list-circular",
    code: "Q15",
    level: "L3",
    marks: 5,
    subtopic: "Circular linked list",
    statement:
      "A circular linked list is 11 → 22 → 33 → 44 → (back to 11). Demonstrate deleteLastNode() on it, showing pointer movements and the resulting list. How does the operation differ when the circular list has only one node?",
    keywords: ["circular", "deleteLastNode"],
    answer: [
      {
        kind: "text",
        text: "Walk until temp->next->next == head, so temp stops on the second-last node (33). last = 44; set 33->next = 11; delete 44. Result: 11 → 22 → 33 → (back to 11).",
      },
      {
        kind: "text",
        text: "A single node points to itself, so the loop is not used. If head->next == head, delete that node and return nullptr.",
      },
    ],
  }),
  paperQuestion({
    id: "dsa-q16",
    topicId: "lists",
    conceptId: "list-intersection",
    code: "Q16",
    level: "L3",
    marks: 5,
    subtopic: "Intersection of linked lists",
    statement:
      "List A: 4 → 1 → 8 → 4 → 5 and List B: 5 → 6 → 1 → 8 → 4 → 5 share the same nodes from the node with value 8 onward. Apply the two-pointer (pointer-switching) algorithm to find the intersection node. Show each step and explain why the pointers are guaranteed to meet.",
    keywords: ["intersection", "two pointer"],
    answer: [
      {
        kind: "text",
        text: "pA = headA, pB = headB. Move both one step at a time; when a pointer reaches NULL, redirect it to the head of the other list. Stop when pA == pB. Both arrive at node 8.",
      },
      {
        kind: "text",
        text: "lenA = 5, lenB = 6, common part = 3. After switching, each pointer has walked lenA + lenB − common = 8 nodes to the intersection. If the lists do not intersect, both become NULL together. Time O(m + n), space O(1).",
      },
    ],
  }),
];

export const dsaQuestionById = Object.fromEntries(dsaQuestions.map((question) => [question.id, question]));

export const dsaTopics: Topic[] = [
  {
    id: "hashing",
    title: "Hashing",
    summary: "Map a key to a slot, and decide what to do when two keys want the same slot.",
    counts: { total: 5, foundational: 2, applied: 3, important: 0 },
    concepts: [
      {
        id: "hash-table",
        title: "Hash function and hash table",
        summary: "h(k) is the slot. A good function is even, fast, and uses the whole key.",
        demo: "hash-table",
        definition: {
          term: "Hash function",
          text: "A hash function h(k) turns a key into a slot number from 0 to m−1. The hash table is the array of those slots. Because the slot is known at once, insert, search and delete are O(1) on average, instead of a walk from the start of the array. A useful function spreads keys evenly, always gives the same key the same slot, and uses the whole key so that 1001 and 1002 do not pile up together.",
        },
        memory: [
          "Uniform: keys spread across slots.",
          "Deterministic and fast: the same key, the same index, in O(1).",
          "Uses the whole key, so 1001 and 1002 do not pile into one slot.",
        ],
        questionIds: ["dsa-q1"],
        searchTerms: ["hash function", "hash table"],
      },
      {
        id: "hash-division",
        title: "Division method",
        summary: "h(k) = k mod m. A prime m stops the hash depending only on the last digits.",
        demo: "hash-division",
        definition: { term: "Division method", text: "The division method takes the remainder when the key is divided by the table size: h(k) = k mod m. With m = 13, the worked keys land at 12, 10 and 11. A prime m is preferred because a composite size such as 10 uses only the last digits, so keys that share an ending collide." },
        memory: ["1234 mod 13 = 12.", "5678 mod 13 = 10.", "91011 mod 13 = 11.", "A composite m such as 10 uses only the last digit."],
        questionIds: ["dsa-q2"],
        searchTerms: ["division method", "mod", "prime"],
      },
      {
        id: "hash-midsquare",
        title: "Mid-square method",
        summary: "Square the key and take the middle digits, so every digit of the key matters.",
        demo: "hash-midsquare",
        definition: { term: "Mid-square", text: "Square the key, then read the middle digits as the slot. For a table of size 100 that is the middle two digits: 47² = 2209 gives 20, and 89² = 7921 gives 92. The middle of a square depends on every digit of the key, which is the weakness of division that mid-square reduces." },
        memory: ["47² = 2209 → 20.", "89² = 7921 → 92."],
        questionIds: ["dsa-q3"],
        searchTerms: ["mid-square", "middle digits"],
      },
      {
        id: "hash-multiply",
        title: "Multiplication method",
        summary: "Keep the fractional part of k × A, then scale it by m.",
        demo: "hash-multiply",
        definition: {
          term: "Multiplication method",
          text: "Multiply the key by a fraction A, about 0.618, and keep only the part after the decimal point. Multiply that fraction by m and take the floor. m only scales the fraction, so m can be a power of 2. h(200) is 9 and h(57) is 3 when m is 16.",
          syntax: "h(k) = ⌊ m × frac(k × A) ⌋",
        },
        memory: ["h(200) = 9.", "h(57) = 3.", "m can be a power of 2, because A decides the spread."],
        questionIds: ["dsa-q4"],
        searchTerms: ["multiplication method", "Knuth", "0.618"],
      },
      {
        id: "hash-collisions",
        title: "Collisions",
        summary: "Two keys, one slot. Chain them in a list, or probe another slot.",
        demo: "hash-collisions",
        definition: { term: "Collision", text: "A collision happens when two different keys want the same slot. Separate chaining keeps both keys in a list on that slot. Open addressing keeps them inside the array and walks to another slot: the next one for linear probing, squares of the step for quadratic probing, or a second hash for double hashing." },
        comparisons: [
          {
            title: "Two ways to handle a collision",
            headers: ["", "Separate chaining", "Open addressing"],
            rows: [
              ["Where the key lives", "A list hanging off the slot.", "Inside the array, in another slot."],
              ["Probe", "Append to that slot's list.", "Linear h+i, quadratic h+i², or double hashing h1 + i·h2."],
            ],
            memory: "Chaining uses extra pointers. Open addressing needs a low load factor.",
          },
        ],
        memory: ["Collision: two keys, one index.", "Chaining never fills the table.", "Open addressing slows as the table fills."],
        questionIds: ["dsa-q5"],
        searchTerms: ["collision", "chaining", "linear probing"],
      },
    ],
    revision: [
      { label: "Hash", text: "h(k) is a slot in 0 … m−1. Average insert, search and delete are O(1).", conceptId: "hash-table" },
      { label: "Division", text: "k mod 13: 1234 → 12, 5678 → 10, 91011 → 11.", conceptId: "hash-division" },
      { label: "Mid-square", text: "47² → 20. 89² → 92.", conceptId: "hash-midsquare" },
      { label: "Multiply", text: "frac(k × 0.618), then × 16. h(200) = 9, h(57) = 3.", conceptId: "hash-multiply" },
      { label: "Collision", text: "Chain in a list, or probe the next slot.", conceptId: "hash-collisions" },
    ],
    quickCheck: [
      {
        id: "dsa-h1",
        prompt: "With m = 13, h(1234) by division is",
        options: ["12", "10", "11", "4"],
        answer: 0,
        explanation: "1234 = 13 × 94 + 12, so h(1234) = 12.",
      },
      {
        id: "dsa-h2",
        prompt: "Mid-square of 47 for a table of size 100 is",
        options: ["22", "09", "20", "47"],
        answer: 2,
        explanation: "47² = 2209. The middle two digits are 20.",
      },
    ],
  },
  {
    id: "prefix",
    title: "Prefix sums and Two Sum",
    summary: "A running total answers a range in one subtraction, and a map finds a pair or a subarray in one pass.",
    counts: { total: 5, foundational: 1, applied: 4, important: 0 },
    concepts: [
      {
        id: "prefix-sum",
        title: "Prefix sums",
        summary: "prefix[i] is the sum of the array up to i. A range is one subtraction.",
        demo: "prefix-sum",
        definition: {
          term: "Prefix sum",
          text: "prefix[i] stores the sum of the array from the start through index i, so a later range does not have to be added again. The sum from l to r is prefix[r] minus prefix[l−1], or just prefix[r] when l is 0. For [3, −1, 4, 2, −5, 6] the prefix is [3, 2, 6, 8, 3, 9], and index 2 to 4 is 3 − 2 = 1. Building it is one pass. Each query is then one subtraction. The extra array is the cost of that speed.",
        },
        memory: ["For [3, −1, 4, 2, −5, 6] the prefix is [3, 2, 6, 8, 3, 9].", "Sum(2..4) = 3 − 2 = 1.", "Build in O(n). Each query is O(1). The array costs O(n) space."],
        questionIds: ["dsa-q6"],
        searchTerms: ["prefix sum", "range"],
      },
      {
        id: "prefix-longest",
        title: "Longest subarray with sum k",
        summary: "A running sum removes the third loop. A prefix map finds the longest length in one pass.",
        demo: "prefix-longest",
        definition: {
          term: "Longest subarray",
          text: "A subarray summing to k is a stretch whose running total grows by k. If the prefix so far is P and P − k was seen at an earlier index j, the stretch after j sums to k. Keep only the first index of each prefix, so the stretch is as long as it can be. On the paper’s array with k = 3, that length is 3.",
        },
        memory: ["Brute force is O(n³). A running sum makes it O(n²).", "With a map, the example array and k = 3 has longest length 3.", "Store the first occurrence only."],
        questionIds: ["dsa-q7", "dsa-q8"],
        searchTerms: ["longest subarray", "sum k"],
      },
      {
        id: "prefix-twosum",
        title: "Two Sum",
        summary: "Look up the complement, then store the current value. Negatives do not change the steps.",
        demo: "prefix-twosum",
        definition: {
          term: "Two Sum",
          text: "For each value x, the other value that would make the target is K − x. Look for that complement in the map before storing x, so one element is not used twice. On [6, 3, 8, 11, 2] with K = 10, 2 finds 8 and the indices are (2, 4). Negative numbers use the same steps.",
        },
        memory: ["[6, 3, 8, 11, 2], K = 10 returns (2, 4): 8 + 2.", "[−4, 7, −1, 5, 3], K = 2 returns (2, 4): −1 + 3.", "Check before insert, or a value can pair with itself."],
        questionIds: ["dsa-q9", "dsa-q10"],
        searchTerms: ["two sum", "complement"],
      },
    ],
    revision: [
      { label: "Prefix", text: "[3, 2, 6, 8, 3, 9]. Sum of index 2 to 4 is 1.", conceptId: "prefix-sum" },
      { label: "Length", text: "Longest subarray summing to 3 has length 3.", conceptId: "prefix-longest" },
      { label: "Pair", text: "Check K − x before storing x. Indices (2, 4) for both worked arrays.", conceptId: "prefix-twosum" },
    ],
    quickCheck: [
      {
        id: "dsa-p1",
        prompt: "prefix = [3, 2, 6, 8, 3, 9]. Sum from index 2 to 4 is",
        options: ["8", "1", "6", "3"],
        answer: 1,
        explanation: "prefix[4] − prefix[1] = 3 − 2 = 1.",
      },
    ],
  },
  {
    id: "lists",
    title: "Linked lists",
    summary: "A node holds a value and a link. The head is the only way in.",
    counts: { total: 6, foundational: 2, applied: 4, important: 0 },
    concepts: [
      {
        id: "list-node",
        title: "A node and the head",
        summary: "next starts as nullptr. head is the first node, or nullptr when the list is empty.",
        demo: "list-node",
        definition: {
          term: "Singly linked node",
          text: "A node stores a value and a pointer to the next node. The constructor that takes only a value sets next to nullptr, so a new node never points at leftover memory. head is the pointer to the first node. If head is nullptr, the list is empty, and losing head means losing the list.",
        },
        memory: ["head == nullptr means the list is empty.", "Losing head loses the list."],
        questionIds: ["dsa-q11"],
        searchTerms: ["node", "head", "nullptr"],
      },
      {
        id: "list-build",
        title: "Build and traverse",
        summary: "Link each new node from the mover. A walk visits every node once.",
        demo: "list-build",
        definition: { term: "Traversal", text: "Traversal starts at head and follows next until nullptr. Each node is visited once, so the time is O(n) and the extra space is O(1). Building [10, 20, 30] links the nodes in that order, and the walk then counts 3." },
        memory: ["[10, 20, 30] becomes 10 → 20 → 30 → NULL.", "The walk returns the count 3."],
        questionIds: ["dsa-q12"],
        searchTerms: ["traversal", "array to list"],
      },
      {
        id: "list-delete-head",
        title: "Deleting the head or the tail",
        summary: "The head move is O(1). The tail needs a walk, unless the list is doubly linked.",
        demo: "list-delete-head",
        definition: {
          term: "deleteHead",
          text: "To delete the first node, remember it in temp, move head to the next node, then free temp. temp is required because after head moves nothing else points at the old node. An empty list returns at once. A single node leaves head as nullptr. The tail is different: a singly linked list has no backward link, so finding the second-last node takes a walk.",
        },
        memory: ["7 → 14 → 21 becomes 14 → 21.", "Without temp the old node leaks.", "Tail deletion is O(n) in a singly linked list."],
        questionIds: ["dsa-q13", "dsa-q14"],
        searchTerms: ["delete head", "tail", "O(1)"],
      },
      {
        id: "list-circular",
        title: "Circular list",
        summary: "The last node points back at head. Stop on the second-last node to drop the last one.",
        demo: "list-circular",
        definition: {
          term: "Circular list",
          text: "In a circular list the last node points back at head, not at nullptr. deleteLastNode walks until it stands on the second-last node, points that node at head, and frees the last one. On 11 → 22 → 33 → 44 the walk stops at 33. A single node points at itself and is deleted separately, leaving nullptr.",
        },
        memory: ["11 → 22 → 33 → 44 becomes 11 → 22 → 33 → back to 11.", "One node: head->next == head, delete it and return nullptr."],
        questionIds: ["dsa-q15"],
        searchTerms: ["circular", "delete last"],
      },
      {
        id: "list-intersection",
        title: "Intersection of two lists",
        summary: "When a pointer falls off, send it to the other head. They meet at the shared node.",
        demo: "list-intersection",
        definition: {
          term: "Two-pointer switch",
          text: "Two pointers walk the two lists together. When one falls off the end, it continues from the other list’s head. They meet at the first shared node, because each has then walked the same distance: the two lengths minus the shared part. On the paper’s lists they meet at 8 after 8 steps. If the lists never meet, both pointers become NULL together.",
        },
        memory: ["The shared node is 8.", "Each pointer walks 8 steps.", "No intersection: both become NULL together. Time O(m + n), space O(1)."],
        questionIds: ["dsa-q16"],
        searchTerms: ["intersection", "pointer switching"],
      },
    ],
    revision: [
      { label: "Head", text: "The only entry. nullptr means empty.", conceptId: "list-node" },
      { label: "Walk", text: "10 → 20 → 30 → NULL. Count is 3. O(n).", conceptId: "list-build" },
      { label: "Delete", text: "Head deletion is O(1) with temp. Tail deletion is O(n).", conceptId: "list-delete-head" },
      { label: "Circle", text: "Second-last becomes the new last and points at head.", conceptId: "list-circular" },
      { label: "Meet", text: "The two pointers meet at 8.", conceptId: "list-intersection" },
    ],
    quickCheck: [
      {
        id: "dsa-l1",
        prompt: "Deleting the first node of a singly linked list is",
        options: ["O(n)", "O(1)", "O(n²)", "O(log n)"],
        answer: 1,
        explanation: "Move head forward and free the old node. A fixed number of steps.",
      },
    ],
  },
];

for (const topic of dsaTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = dsaQuestionById[id];
      if (!question) throw new Error(`Missing question ${id}`);
      if (question.conceptId !== concept.id) throw new Error(`${id} concept mismatch`);
      seen.add(id);
    }
  }
  for (const question of dsaQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached`);
  }
}
