import type { Topic } from "../types";
import { dtreesQuestions } from "./dtrees";
import { checkTopics } from "./ennounsTopic";
import { PSEUDO, qc } from "./daaShared";

export const dtreesTopics: Topic[] = [
  {
    id: "dtrees",
    title: "Binary Trees and Binary Search Trees",
    summary: "Root, leaf and height; preorder, inorder and postorder traversals; the BST rule (smaller left, larger right) that makes search and insert O(h); and BST queries: maximum, lowest common ancestor, kth smallest and counting leaves.",
    counts: { total: 15, foundational: 5, applied: 10, important: 0 },
    concepts: [
      {
        id: "daa-t-terms",
        title: "Tree terms: root, leaf, height",
        summary: "The root is the top node with no parent; a leaf has no children. Height counts the edges on the longest root-to-leaf path: −1 for an empty tree, 0 for a single node.",
        demo: "daa-t-terms",
        definition: {
          term: "Root, leaf and height",
          text: "Root: the top node, with no parent. Leaf: a node with no children. Height: the number of edges on the longest path from the root to a leaf (−1 for an empty tree, 0 for a single node).",
          syntax: "height(node) = 1 + max(height(left), height(right))",
        },
        memory: [
          "Complexity: finding the height visits every node, O(n).",
          "Empty tree → −1; single node → 0.",
          "Root 1 with left child 2, which has left child 3: height(3) = 0, height(2) = 1, height(1) = 2.",
          "Height is worked out bottom-up: children first, then the parent.",
        ],
        syntax: "height(node):\n    if node == NULL: return -1\n    return 1 + max(height(node.left), height(node.right))",
        syntaxLabel: PSEUDO,
        questionIds: ["dtrees-q2", "dtrees-q10"],
        searchTerms: ["root", "leaf", "height", "edges", "binary tree", "depth"],
      },
      {
        id: "daa-t-trav",
        title: "Traversals: preorder, inorder, postorder",
        summary: "Preorder is node, left, right; inorder is left, node, right; postorder is left, right, node. Preorder can also run with a stack by pushing the right child before the left.",
        demo: "daa-t-trav",
        definition: {
          term: "Traversals",
          text: "Preorder visits the node, then the left subtree, then the right subtree. Inorder visits the left subtree, then the node, then the right subtree; on a BST it prints the values in sorted order. Postorder visits the left subtree, then the right subtree, then the node; it is used, for example, to delete a tree (children before parent).",
        },
        memory: [
          "Complexity: every traversal is O(n).",
          "Tree A (B (D, E), C): preorder A B D E C; inorder D B E A C; postorder D E B C A.",
          "Iterative preorder: push the right child before the left, so the left is processed first. Root 1, left 2 (4, 5), right 3 → 1 2 4 5 3.",
          "Root 8, left 3, right 10 → inorder 3 8 10. Root 1, left 2, right 3 → postorder 2 3 1.",
        ],
        syntax: "inorder(node):\n    if node == NULL: return\n    inorder(node.left)\n    print node.data\n    inorder(node.right)",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Preorder vs inorder vs postorder",
            headers: ["", "Preorder", "Inorder", "Postorder"],
            rows: [
              ["Order", "node, left, right", "left, node, right", "left, right, node"],
              ["A (B (D, E), C)", "A B D E C", "D B E A C", "D E B C A"],
              ["Node printed", "Before its subtrees", "Between its subtrees", "After its subtrees"],
              ["Use", "Root first (copying a tree)", "Sorted output of a BST", "Deleting a tree (children before parent)"],
            ],
            memory: "The name says where the node goes: pre = first, in = middle, post = last.",
          },
        ],
        questionIds: ["dtrees-q3", "dtrees-q5", "dtrees-q9", "dtrees-q13"],
        searchTerms: ["preorder", "inorder", "postorder", "traversal", "iterative preorder", "stack", "tree walk"],
      },
      {
        id: "daa-t-bst",
        title: "Binary search tree property",
        summary: "In a BST every value in a node’s left subtree is smaller and every value in its right subtree is larger, so inorder gives the values in ascending order.",
        demo: "daa-t-bst",
        definition: {
          term: "Binary search tree (BST)",
          text: "A BST is a binary tree in which, for every node, all values in the left subtree are smaller and all values in the right subtree are larger. This lets search, insert and delete skip half of a balanced tree at each step.",
          syntax: "left subtree < node < right subtree",
        },
        memory: [
          "Complexity: search, insert and delete are O(h); a balanced tree halves the work at each step.",
          "Example: root 50, left 30, right 70.",
          "Inorder of a BST is sorted; preorder prints the root before smaller values.",
          "The smallest value is the leftmost node; the largest is the rightmost.",
        ],
        comparisons: [
          {
            title: "Binary tree vs binary search tree",
            headers: ["", "Binary tree", "Binary search tree"],
            rows: [
              ["Rule", "At most two children", "Left subtree smaller, right subtree larger"],
              ["Inorder output", "Any order", "Ascending (sorted)"],
              ["Search", "May need every node, O(n)", "One path from the root, O(h)"],
            ],
            memory: "BST = binary tree + the smaller-left, larger-right rule.",
          },
        ],
        questionIds: ["dtrees-q1", "dtrees-q4"],
        searchTerms: ["binary search tree", "BST", "BST property", "left smaller", "right larger", "sorted", "inorder"],
      },
      {
        id: "daa-t-insert",
        title: "BST search and insert",
        summary: "Start at the root: equal means found, smaller goes left, larger goes right. Insert walks the same path, remembering the parent, and attaches the new node where the path reaches NULL.",
        demo: "daa-t-insert",
        definition: {
          term: "BST search and insert",
          text: "At each node compare x with the node’s data: equal means found; smaller means go left; larger means go right. To insert, walk down from the root as in search, remembering the parent, and attach the new node as the parent’s left or right child.",
        },
        memory: [
          "Complexity: search and insert are O(h), where h is the height.",
          "BST 50 (30 (20, 40), 70 (60, 80)), x = 60: 50 → right 70 → left 60 → found.",
          "Insert 35 into 50 (30 (20, 40), 70): 50 → 30 → 40 → 35 becomes the left child of 40.",
          "Keys 45, 25, 65, 15, 35, 55 → inorder 15 25 35 45 55 65; preorder 45 25 15 35 65 55.",
          "A duplicate is not inserted.",
        ],
        syntax: "newNode = node with data x\nif root == NULL: root = newNode; return\ncur = root; parent = NULL\nwhile cur != NULL:\n    parent = cur\n    if x < cur.data: cur = cur.left\n    else if x > cur.data: cur = cur.right\n    else: return        // duplicate, not inserted\nif x < parent.data: parent.left = newNode\nelse: parent.right = newNode",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Search vs insert",
            headers: ["", "Search (Q6)", "Insert (Q8)"],
            rows: [
              ["Walk", "Smaller → left, larger → right", "The same path"],
              ["Remembers", "Only cur", "cur and parent"],
              ["Reaches NULL", "return false (not found)", "Attach the new node to parent"],
              ["Equal value", "return true (found)", "Duplicate, not inserted"],
            ],
            memory: "Insert = a search that stops at NULL and adds a node there.",
          },
        ],
        questionIds: ["dtrees-q6", "dtrees-q7", "dtrees-q8"],
        searchTerms: ["BST search", "BST insert", "iterative search", "parent", "build BST", "insert keys"],
      },
      {
        id: "daa-t-queries",
        title: "BST queries: maximum, kth smallest, lowest common ancestor",
        summary: "The maximum is the rightmost node. The kth smallest is the kth node visited inorder. The lowest common ancestor of p and q is the first node on the path that splits them.",
        demo: "daa-t-queries",
        definition: {
          term: "Lowest common ancestor (LCA)",
          text: "If both values are smaller than the node, the LCA is in the left subtree; if both are larger, it is in the right subtree; otherwise the current node splits them and is the LCA.",
        },
        memory: [
          "Complexity: maximum O(h); LCA O(h); kth smallest O(h + k).",
          "BST 50 (30, 70 (60, 80)): 50 → 70 → 80 → maximum 80.",
          "BST 20 (10 (5, 15), 30): lca(5, 15) → both < 20 → 10; 5 < 10 < 15 → LCA = 10.",
          "BST 50 (30 (20, 40), 70), k = 3: inorder 20, 30, 40 → 3rd smallest 40.",
        ],
        syntax: "lca(node, p, q):\n    while node != NULL:\n        if p < node.data and q < node.data: node = node.left\n        else if p > node.data and q > node.data: node = node.right\n        else: return node\n    return NULL",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Three BST queries",
            headers: ["", "Maximum (Q11)", "LCA (Q14)", "Kth smallest (Q15)"],
            rows: [
              ["Idea", "Keep going right", "Follow both values until they split", "Count nodes in inorder"],
              ["Stops when", "node.right == NULL", "p and q are on different sides (or one is the node)", "count == k"],
              ["Time", "O(h)", "O(h)", "O(h + k)"],
            ],
            memory: "Max: right. LCA: split. Kth: count inorder.",
          },
        ],
        questionIds: ["dtrees-q11", "dtrees-q14", "dtrees-q15"],
        searchTerms: ["maximum in BST", "findMax", "lowest common ancestor", "LCA", "kth smallest", "inorder count"],
      },
      {
        id: "daa-t-leaves",
        title: "Counting leaves",
        summary: "A leaf counts 1, an empty subtree counts 0, and any other node’s count is the sum of its two subtrees’ counts, worked out bottom-up.",
        demo: "daa-t-leaves",
        definition: {
          term: "Counting leaves",
          text: "A leaf has no children and counts 1; any other node’s count is the sum of its subtrees’ counts.",
          syntax: "countLeaves(node) = countLeaves(left) + countLeaves(right)",
        },
        memory: [
          "Complexity: O(n).",
          "NULL → 0; a leaf → 1.",
          "45 (25 (15, 35), 65 (55, NULL)): countLeaves(25) = 1 + 1 = 2; countLeaves(65) = 1 + 0 = 1; total = 3.",
        ],
        syntax: "countLeaves(node):\n    if node == NULL: return 0\n    if node.left == NULL and node.right == NULL: return 1\n    return countLeaves(node.left) + countLeaves(node.right)",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Height vs count of leaves",
            headers: ["", "height (Q10)", "countLeaves (Q12)"],
            rows: [
              ["Empty tree", "−1", "0"],
              ["A leaf", "0", "1"],
              ["Other node", "1 + max(left, right)", "left + right"],
            ],
            memory: "Height takes the max of the children; leaves adds them up.",
          },
        ],
        questionIds: ["dtrees-q12"],
        searchTerms: ["count leaves", "leaf nodes", "countLeaves", "recursion", "bottom-up"],
      },
    ],
    revision: [
      { label: "Terms", text: "Root: no parent. Leaf: no children. Height: edges on the longest root-to-leaf path; empty −1, one node 0.", conceptId: "daa-t-terms" },
      { label: "Traversals", text: "A (B (D, E), C): pre A B D E C; in D B E A C; post D E B C A.", conceptId: "daa-t-trav" },
      { label: "Iterative preorder", text: "Pop, print, push right, push left.", conceptId: "daa-t-trav" },
      { label: "BST rule", text: "Left subtree smaller, right subtree larger; inorder is sorted.", conceptId: "daa-t-bst" },
      { label: "Search / insert", text: "Smaller → left, larger → right; insert at the NULL where the search ends. O(h).", conceptId: "daa-t-insert" },
      { label: "Build", text: "45, 25, 65, 15, 35, 55 → preorder 45 25 15 35 65 55.", conceptId: "daa-t-insert" },
      { label: "Queries", text: "Max = rightmost; LCA = split point; kth smallest = kth inorder visit.", conceptId: "daa-t-queries" },
      { label: "Leaves", text: "NULL 0, leaf 1, else left + right. Q12 tree → 3.", conceptId: "daa-t-leaves" },
    ],
    quickCheck: [
      qc("dtrees-qc1", "The inorder traversal of a BST holding 20, 10, 30 is:", ["20 10 30", "10 20 30", "10 30 20", "30 20 10"], 1, "Inorder visits left, node, right, and in a BST every left value is smaller, so the output is sorted: 10 20 30."),
      qc("dtrees-qc2", "The minimum value in a BST is found at the:", ["Root", "Leftmost node", "Rightmost node", "Any leaf"], 1, "Smaller values are always to the left, so keep going left until there is no left child. The rightmost node is the maximum."),
      qc("dtrees-qc3", "Searching a BST of height h takes:", ["O(1)", "O(h)", "O(n²)", "O(n log n)"], 1, "Each comparison moves one level down (left or right), so the search follows at most one root-to-leaf path: O(h)."),
    ],
  },
];

checkTopics(dtreesTopics, dtreesQuestions);
