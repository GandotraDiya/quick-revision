import type { Topic } from "../types";
import { dheapsQuestions } from "./dheaps";
import { checkTopics } from "./ennounsTopic";
import { PSEUDO, qc } from "./daaShared";

export const dheapsTopics: Topic[] = [
  {
    id: "dheaps",
    title: "Heaps and Priority Queues",
    summary: "A heap is a complete binary tree stored in an array: parent (i − 1) / 2, children 2i + 1 and 2i + 2. Insert bubbles up, deleting the root sinks down, a whole array heapifies bottom-up in O(n), heapsort sorts in place, and a size-k heap answers k problems in O(n log k).",
    counts: { total: 15, foundational: 0, applied: 15, important: 0 },
    concepts: [
      {
        id: "daa-h-array",
        title: "Heap as an array: parent and child indexes",
        summary: "A heap is a complete binary tree (every level full except the last, which fills left to right) that obeys the heap order: in a max heap every parent is ≥ its children. Complete means no gaps, so it is stored level by level in an array with no pointers: the left child of index i is 2i + 1, the right child is 2i + 2, and the parent is (i − 1) / 2.",
        demo: "daa-h-array",
        definition: {
          term: "Array heap",
          text: "A heap is a complete binary tree kept in an array level by level. For index i: left child 2i + 1, right child 2i + 2, parent (i − 1) / 2 (whole-number division). In a max heap every node is ≥ both children, so the root holds the maximum; a min heap is the mirror image. Only internal nodes (indexes 0 to (n − 2)/2) have children, so only they need checking. A heap is not sorted: siblings and cousins can be in any order.",
          syntax: "left = 2i+1   right = 2i+2   parent = (i-1)/2",
        },
        deeper:
          "Why the formulas work: level d holds 2^d nodes and starts at index 2^d − 1. If i is the j-th node of its level (counting from 0), its children are the 2j-th and (2j + 1)-th nodes of the next level, which works out to indexes 2i + 1 and 2i + 2; reversing that gives the parent (i − 1) / 2. Why checking parent–child pairs is enough: ≥ is transitive, so if every parent is ≥ its children, every node is ≥ everything below it and the root is the maximum. Because the tree is complete, its height is only ⌊log₂ n⌋, which is what makes insert and delete O(log n).",
        memory: [
          "Complexity: checking a whole array is O(n), since each of the about n/2 internal nodes is checked once; reaching a parent or child is O(1) arithmetic.",
          "Left child of index i: 2i + 1. Right child: 2i + 2. Parent: (i − 1) / 2.",
          "[90, 15, 10, 7, 12, 2] is a max heap; [9, 15, 10] is not (9 < 15).",
          "Only indexes 0 to (n − 2)/2 have children.",
        ],
        syntax: "for i = 0 to (n-2)/2:\n    l = 2i+1; r = 2i+2\n    if l < n and a[i] < a[l]: return false\n    if r < n and a[i] < a[r]: return false\nreturn true",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Max heap vs min heap",
            headers: ["", "Max heap", "Min heap"],
            rows: [
              ["Rule", "Parent ≥ children", "Parent ≤ children"],
              ["Root", "The largest value", "The smallest value"],
              ["Heapify swaps with", "The larger child", "The smaller child"],
            ],
            memory: "Max heap: biggest on top. Min heap: smallest on top.",
          },
        ],
        questionIds: ["dheaps-q9"],
        alsoShowQuestionIds: ["dheaps-q1"],
        searchTerms: ["heap", "array heap", "parent index", "left child 2i+1", "right child 2i+2", "complete binary tree", "check max heap"],
      },
      {
        id: "daa-h-insert",
        title: "Insert: heapify up, in max heaps and min heaps",
        summary: "Fix the shape first, then the order: put the new value at the end of the array (the only place that keeps the tree complete), then swap it with its parent while it is larger (max heap) or smaller (min heap). Only the path up to the root can break, so this is O(log n).",
        demo: "daa-h-insert",
        definition: {
          term: "Heapify up",
          text: "Place x at index size, the next free place in the bottom level, so the tree stays complete. Now the only pairs that can be out of order are on the path from x up to the root. While x is larger than its parent (max heap) or smaller than its parent (min heap), swap them and move up, with parent(i) = (i − 1) / 2. Stop when the parent is in order or x reaches the root.",
          syntax: "while i > 0 and heap[parent(i)] < heap[i]: swap; i = parent(i)",
        },
        deeper:
          "Why stopping early is safe: before the insert every parent–child pair was in order. A swap changes only the pair between x and its parent; the parent moves down into x’s old place, and it was already ≥ (max heap) everything below that place, so nothing below breaks. Once x meets a parent that is in the right order, the pairs above were never touched, so the whole heap is valid. Inserting n values one at a time builds a heap in O(n log n); the bottom-up build is faster, O(n).",
        memory: [
          "Complexity: O(log n): at most one swap per level, and a complete tree has about log₂ n levels.",
          "Max heap [50, 30, 40, 10, 20], insert 45 → [50, 30, 45, 10, 20, 40].",
          "Min heap [2, 5, 8, 9, 7], insert 4 → [2, 5, 4, 9, 7, 8].",
          "Max heap: stop when the parent is larger. Min heap: stop when the parent is smaller.",
        ],
        syntax: "heap[size] = x; i = size; size = size + 1\nwhile i > 0 and heap[parent(i)] < heap[i]:\n    swap heap[parent(i)] and heap[i]\n    i = parent(i)",
        syntaxLabel: PSEUDO,
        questionIds: ["dheaps-q1", "dheaps-q11"],
        searchTerms: ["heap insert", "heapify up", "bubble up", "sift up", "max heap insert", "min heap insert"],
      },
      {
        id: "daa-h-delete",
        title: "Delete the root: heapify down",
        summary: "The root is the max (or min), found in O(1). To remove it without leaving a hole, move the last element to the root (keeping the tree complete), shrink the heap, then sink that value by swapping with the larger child (max heap) or the smaller child (min heap) until it is in order. O(log n).",
        demo: "daa-h-delete",
        definition: {
          term: "Heapify down",
          text: "Heapify down (sift down) repairs a heap in which only node i may be out of place and both of its subtrees are already heaps. Compare the node with its children; if a child is larger (max heap), swap with the larger child and continue from that child’s position. Stop when the node is ≥ both children or is a leaf. A min heap uses ≤ and the smaller child.",
          syntax: "largest = i; l = 2i+1; r = 2i+2",
        },
        deeper:
          "Why the larger child: the child that moves up becomes the parent of its sibling, so it must be ≥ that sibling, and only the larger of the two qualifies. After the swap, the upper position holds the largest of the three values and is correct; the only possible problem is in the subtree the sinking value entered, which is the same problem one level lower. Each step goes down a level, so there are at most ⌊log₂ n⌋ swaps. Why the last element fills the root: removing any other cell would leave a gap in the complete tree and break the index formulas.",
        memory: [
          "Complexity: O(log n): at most one swap per level.",
          "[50, 30, 40, 10, 20, 35]: remove 50 → [35, 30, 40, 10, 20] → [40, 30, 35, 10, 20].",
          "[3, 9, 8, 4, 5], heapify at 0 → [9, 3, 8, 4, 5] → [9, 5, 8, 4, 3].",
          "Min heap [1, 3, 5, 9, 7]: remove 1 → [7, 3, 5, 9] → [3, 7, 5, 9].",
        ],
        syntax: "heapify(heap, n, i):\n    largest = i; l = 2i+1; r = 2i+2\n    if l < n and heap[l] > heap[largest]: largest = l\n    if r < n and heap[r] > heap[largest]: largest = r\n    if largest != i:\n        swap heap[i], heap[largest]\n        heapify(heap, n, largest)",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Heapify up vs heapify down",
            headers: ["", "Heapify up (insert)", "Heapify down (delete root)"],
            rows: [
              ["Starts at", "The last index", "The root, index 0"],
              ["Compares with", "The parent, (i − 1) / 2", "The children, 2i + 1 and 2i + 2"],
              ["Max heap swaps when", "Parent < node", "A child > node (with the larger child)"],
              ["Time", "O(log n)", "O(log n)"],
            ],
            memory: "Insert climbs up; delete sinks down.",
          },
        ],
        questionIds: ["dheaps-q2", "dheaps-q6", "dheaps-q14"],
        searchTerms: ["delete root", "extract max", "extract min", "heapify down", "sift down", "larger child", "smaller child"],
      },
      {
        id: "daa-h-build",
        title: "Building a heap bottom-up",
        summary: "Leaves are already one-node heaps, so heapify each internal node from index n/2 − 1 back to 0. Going backwards guarantees that a node’s subtrees are already heaps when its turn comes. The total work is O(n), because most nodes are near the bottom and can only sink a little.",
        demo: "daa-h-build",
        definition: {
          term: "Bottom-up heap building",
          text: "Leaves (indexes n/2 to n − 1) are already heaps, so heapify each internal node from the last one (index n/2 − 1) back to the root. Children have larger indexes than their parent, so when heapify(i) runs both subtrees of i are already heaps, which is exactly what heapify needs. A min heap uses the min-heap comparison (parent ≤ children), so any array, including a max heap, can be turned into a min heap the same way.",
          syntax: "for i = n/2 - 1 down to 0: heapify(heap, n, i)",
        },
        deeper:
          "Why O(n) and not O(n log n): a node can sink at most as many levels as its own height. About n/2 nodes are leaves (no work), about n/4 sink at most 1 level, n/8 at most 2, n/16 at most 3, and so on. The total is n · (1/4 + 2/8 + 3/16 + …) = n · 1, so about n swaps: O(n). Inserting the values one by one is O(n log n) in the worst case, because each new value starts at the bottom and may climb the whole height; building bottom-up puts the many nodes where the paths are short.",
        memory: [
          "Complexity: O(n), not O(n log n): half the nodes are leaves and do nothing, and most of the rest sink only a level or two.",
          "[4, 10, 3, 5, 1] → max heap [10, 5, 3, 4, 1].",
          "[9, 4, 7, 1, 2] → min heap [1, 2, 7, 4, 9].",
          "Max heap [9, 7, 5, 3, 1] → min heap [1, 3, 5, 9, 7].",
        ],
        syntax: "for i = n/2 - 1 down to 0:\n    heapify(heap, n, i)",
        syntaxLabel: PSEUDO,
        questionIds: ["dheaps-q7", "dheaps-q10", "dheaps-q12"],
        searchTerms: ["build heap", "heapify", "bottom-up", "n/2 - 1", "convert max heap to min heap", "O(n) build"],
      },
      {
        id: "daa-h-sort",
        title: "Heapsort",
        summary: "Build a max heap so the largest value is at the root. Then repeat: swap the root with the last cell of the heap part (its final sorted place), shrink the heap by one, and heapify the root to bring up the next largest. The sorted part grows from the end. O(n log n) in every case, O(1) extra space.",
        demo: "daa-h-sort",
        definition: {
          term: "Heapsort",
          text: "Build a max heap; then, for i = n − 1 down to 1, swap a[0] (the largest value left) with a[i], which is its final sorted position, and heapify a[0 … i − 1] to bring the next largest to the root. Invariant: a[i … n − 1] holds the largest values in sorted order, and every value still in the heap is ≤ all of them.",
        },
        deeper:
          "Why a max heap gives ascending order: each round removes the largest remaining value and parks it at the back, so the array fills from the end. The heap shrinks by one each round, so the sorted part is never disturbed again. Cost: O(n) to build, then n − 1 heapify calls of O(log n) each, so O(n log n) in the best, average and worst case. Compared with others: quicksort can degrade to O(n²) and merge sort needs an O(n) extra array, while heapsort does neither; but heapsort is not stable (equal values can change order), and in practice it is usually slower than a good quicksort.",
        memory: [
          "Complexity: O(n log n) time in every case (O(n) build + n − 1 heapifies of O(log n)), O(1) extra space; not stable.",
          "[4, 10, 3] → max heap [10, 4, 3] → [3, 4, 10] → heapify [4, 3, 10] → [3, 4, 10] sorted.",
          "Each round puts the current largest at the end of the heap part.",
        ],
        syntax: "for i = n/2 - 1 down to 0: heapify(a, n, i)\nfor i = n-1 down to 1:\n    swap a[0] and a[i]\n    heapify(a, i, 0)",
        syntaxLabel: PSEUDO,
        questionIds: ["dheaps-q3"],
        searchTerms: ["heapsort", "heap sort", "in-place sort", "O(n log n)"],
      },
      {
        id: "daa-h-k",
        title: "Heaps for k problems: kth smallest, k smallest, k closest",
        summary: "To find the k smallest you only need to remember the best k seen so far. Keep them in a max heap of size k: its top is the largest kept value, the one a smaller newcomer should replace. At the end the heap holds the k smallest and its top is the kth smallest. Ordering by distance |v − x| gives the k closest. O(n log k).",
        demo: "daa-h-k",
        definition: {
          term: "Size-k heap",
          text: "Keep the k smallest values seen so far in a max heap; its top is the largest of them, i.e. the kth smallest so far. For each new value: if the heap has fewer than k values, push it; else if it is smaller than the top, the top can no longer be among the k smallest, so pop it and push the new value; otherwise skip it. For the k closest values to x, use the distance |v − x| as the key.",
        },
        deeper:
          "Invariant: after each value is read, the heap holds the k smallest values seen so far. A new value smaller than the top must get in, and the top now has k values ≤ it, so it must go. A value ≥ the top cannot get in, because k kept values are already ≤ it. The heap type is the opposite of what you might first guess: to keep the k smallest you throw out the largest, so you need a max heap; to keep the k largest you throw out the smallest, so you need a min heap. Compared with sorting (O(n log n)), this wins when k is much smaller than n, uses only O(k) memory, and works on a stream where the values arrive one at a time.",
        memory: [
          "Complexity: O(n log k) time, O(k) space: each value costs one comparison and at most one pop and one push on a heap of size k.",
          "[7, 10, 4, 3, 20, 15], k = 3 → 3rd smallest 7.",
          "[12, 3, 17, 8, 1], k = 2 → the 2 smallest are 1 and 3.",
          "[1, 5, 8, 10, 12], x = 9, k = 2 → closest 8 and 10.",
        ],
        syntax: "for each element x in array:\n    if heap size < k: push x\n    else if x < heap top: pop; push x\nreturn heap top",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Which heap for which problem",
            headers: ["Problem", "Heap", "Answer"],
            rows: [
              ["Kth smallest (Q4)", "Max heap of size k", "The top"],
              ["K smallest (Q13)", "Max heap of size k", "All elements in the heap"],
              ["K closest to x (Q8)", "Max heap of size k by |v − x|", "Values left in the heap"],
              ["Second smallest (Q15)", "Min heap of all values", "Root after removing the root"],
              ["Merge K lists (Q5)", "Min heap of list heads", "Pop order"],
            ],
            memory: "Keep the k smallest → max heap (throw out the biggest).",
          },
        ],
        questionIds: ["dheaps-q4", "dheaps-q8", "dheaps-q13"],
        searchTerms: ["kth smallest", "k smallest", "k closest", "priority queue", "size k heap"],
      },
      {
        id: "daa-h-merge",
        title: "Merge K sorted lists with a min heap",
        summary: "Each list is sorted, so the next merged value is always the smallest of the K list fronts. Keep the fronts in a min heap: pop the smallest, append it to the result, and push the next node from the same list. The heap never holds more than one node per list, so the merge is O(N log K).",
        demo: "daa-h-merge",
        definition: {
          term: "K-way merge",
          text: "A min heap holds one node from each non-empty list: its front, the smallest node of that list not yet merged. The smallest front is the smallest unmerged node overall, so popping the root gives the next value of the merged list. Only that list’s front has changed, so its next node is pushed to take its place.",
          syntax: "node = pop smallest; tail.next = node; push node.next",
        },
        deeper:
          "Why each pop is correct: every node still waiting in a list is ≥ its list’s front, and every front is ≥ the heap’s root, so the root is ≤ every unmerged node. Alternatives: comparing all K fronts each time costs O(K) per node, O(N · K) in total; merging the lists two at a time in rounds (like merge sort) also gives O(N log K). The heap method is simple, uses only O(K) extra space, and also works when the lists are streams.",
        memory: [
          "Complexity: O(N log K), N = total nodes, K = lists: each node is pushed and popped once, and each heap operation is O(log K) because the heap holds at most K nodes.",
          "Lists 1 → 4, 2 → 5, 3 → 6: pops 1, 2, 3, 4, 5, 6 → 1 → 2 → 3 → 4 → 5 → 6.",
          "The heap holds at most K nodes, one per list.",
          "A dummy node avoids a special case for the first append.",
        ],
        syntax: "for each list i: if head[i] != NULL: push head[i] into min heap (by data)\ndummy = new node; tail = dummy\nwhile heap not empty:\n    node = pop smallest\n    tail.next = node; tail = node\n    if node.next != NULL: push node.next\ntail.next = NULL\nreturn dummy.next",
        syntaxLabel: PSEUDO,
        questionIds: ["dheaps-q5"],
        searchTerms: ["merge k sorted lists", "k-way merge", "min heap of heads", "priority queue merge", "O(N log K)"],
      },
      {
        id: "daa-h-second",
        title: "Second smallest with a min heap",
        summary: "The second smallest is the smallest value left once the minimum is removed. Build a min heap (minimum at the root), delete the root (last value to the top, then sift down with the smaller child), and the new root is the second smallest. O(n).",
        demo: "daa-h-second",
        definition: {
          term: "Second smallest",
          text: "After building a min heap, the root is the smallest. Removing it with delete-min (move the last value to the root, then heapify down with the smaller child) leaves a valid min heap of the other values, whose root is their smallest: the second smallest. Only one copy of the minimum is removed, so if the smallest appears twice, that value is returned again.",
          syntax: "build min heap; remove root; return heap[0]",
        },
        deeper:
          "Where the second smallest sits: every value except the root has a parent that is ≤ it, and only the minimum is smaller than the second smallest, so (in a heap of at least two values) the second smallest always appears at index 1 or 2, a child of the root. So after building you could also return the smaller of heap[1] and heap[2]. A single pass that tracks the smallest and second smallest is also O(n) time with O(1) space; the heap method pays off when you need the 2nd, 3rd, 4th … smallest one after another, each for O(log n).",
        memory: [
          "Complexity: O(n): building is O(n), one removal is O(log n).",
          "[6, 2, 9, 4] → min heap [2, 4, 9, 6] → remove 2 → [6, 4, 9] → [4, 6, 9] → second smallest 4.",
          "[5, 1, 1, 8] returns 1: the smallest value appears twice.",
        ],
        syntax: "build min heap from the array\nmin = heap[0]; heap[0] = heap[size-1]; size = size - 1\nheapify-down(0) using min-heap comparison\nreturn heap[0]",
        syntaxLabel: PSEUDO,
        questionIds: ["dheaps-q15"],
        searchTerms: ["second smallest", "second minimum", "min heap", "remove root", "extract min"],
      },
    ],
    revision: [
      { label: "Indexes", text: "left 2i + 1, right 2i + 2, parent (i − 1) / 2.", conceptId: "daa-h-array" },
      { label: "Insert", text: "Add at the end, swap up. [50, 30, 40, 10, 20] + 45 → [50, 30, 45, 10, 20, 40].", conceptId: "daa-h-insert" },
      { label: "Delete root", text: "Last to root, sink down with the larger child. O(log n).", conceptId: "daa-h-delete" },
      { label: "Build", text: "Heapify from n/2 − 1 down to 0: [4, 10, 3, 5, 1] → [10, 5, 3, 4, 1]. O(n).", conceptId: "daa-h-build" },
      { label: "Heapsort", text: "Build, then swap root to the end and heapify the rest. O(n log n), O(1) space.", conceptId: "daa-h-sort" },
      { label: "Size-k heap", text: "Max heap of size k keeps the k smallest; its top is the kth smallest. O(n log k).", conceptId: "daa-h-k" },
      { label: "Merge K lists", text: "Min heap of list heads: pop the smallest, push its next. 1 → 4, 2 → 5, 3 → 6 → 1 → 2 → 3 → 4 → 5 → 6. O(N log K).", conceptId: "daa-h-merge" },
      { label: "Second smallest", text: "Build a min heap, remove the root, heapify: [6, 2, 9, 4] → 4.", conceptId: "daa-h-second" },
    ],
    quickCheck: [
      qc("dheaps-qc1", "In an array heap, the left child of index i is at:", ["i/2", "2i+1", "2i+2", "i−1"], 1, "With the root at index 0, the children of i are 2i + 1 (left) and 2i + 2 (right), and the parent is (i − 1) / 2."),
      qc("dheaps-qc2", "Building a heap bottom-up from n elements takes:", ["O(n)", "O(n log n)", "O(log n)", "O(n²)"], 0, "Leaves are already heaps, so only internal nodes from n/2 − 1 down to 0 are heapified; the total work is O(n)."),
      qc("dheaps-qc3", "To find the kth largest element efficiently, we keep a:", ["Max heap of size n", "Min heap of size k", "Stack of size k", "Queue of size k"], 1, "It mirrors the kth smallest (a max heap of size k): to keep the k largest, the heap must throw out the smallest, so it is a min heap whose top is the kth largest."),
    ],
  },
];

checkTopics(dheapsTopics, dheapsQuestions);
