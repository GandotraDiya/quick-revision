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
        summary: "The root is the only node with no parent; a leaf has no children. Height counts the edges on the longest root-to-leaf path: −1 for an empty tree, 0 for a single node. Height matters because every BST search or insert costs O(h).",
        demo: "daa-t-terms",
        definition: {
          term: "Root, leaf and height",
          text: "Root: the top node, the only one with no parent. Leaf: a node with no children. Height: the number of edges on the longest path from the root down to a leaf. A tree is a node plus two subtrees, and the longest path goes one edge down into the taller subtree, so height(node) = 1 + max(height(left), height(right)). An empty tree is −1, which makes a single node 1 + (−1) = 0.",
          syntax: "height(node) = 1 + max(height(left), height(right))",
        },
        deeper:
          "Why −1 for NULL? The formula adds one edge for the step from a node to its child. A single node has no edges, so 1 + max(height(NULL), height(NULL)) must be 0, which forces height(NULL) = −1. (Some books count nodes instead of edges: then an empty tree is 0 and a single node is 1, so check which convention a question uses.) Height has to be computed bottom-up, in postorder, because a node's value needs both children's values first. It is important because it bounds every BST operation: a balanced tree of n nodes has height about log₂ n, while a chain has height n − 1.",
        memory: [
          "Complexity: O(n), because each node is visited once and does O(1) work after its children return.",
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
        summary: "A traversal visits every node exactly once. The three orders differ only in when the node is printed: before its subtrees (preorder: node, left, right), between them (inorder: left, node, right) or after them (postorder: left, right, node). Preorder can also run with a stack by pushing the right child before the left.",
        demo: "daa-t-trav",
        definition: {
          term: "Traversals",
          text: "Preorder visits the node, then the left subtree, then the right subtree; it meets the root first, so it is used to copy a tree. Inorder visits the left subtree, then the node, then the right subtree; on a BST it prints the values in sorted order. Postorder visits the left subtree, then the right subtree, then the node; children come before their parent, so it is used to delete a tree. All three visit each node once, so each is O(n).",
        },
        deeper:
          "Why the recursion works: a binary tree is a node plus two smaller binary trees, so traversing it means traversing the left subtree, traversing the right subtree and printing the node at one of three moments. The base case is NULL, which prints nothing. Iterative preorder replaces the call stack with an explicit stack: pop a node, print it, push its right child and then its left. A stack is last in, first out, so the left child is on top, and the whole left subtree is printed before the right child is even popped. Inorder on a BST is sorted because every key on the left is smaller and every key on the right is larger than the node printed between them.",
        memory: [
          "Complexity: every traversal is O(n) time (each node once) and O(h) extra space for the recursion or the stack.",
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
        summary: "In a BST every value in a node’s left subtree is smaller and every value in its right subtree is larger. So one comparison tells you which side a key must be on, a search follows a single path (O(h)), and inorder gives the values in ascending order.",
        demo: "daa-t-bst",
        definition: {
          term: "Binary search tree (BST)",
          text: "A BST is a binary tree in which, for every node, all values in the left subtree are smaller and all values in the right subtree are larger. This is what makes it fast: comparing x with a node rules out one whole subtree, just as binary search rules out half of a sorted array. Search, insert and delete each follow one root-to-leaf path, so they cost O(h): about log₂ n when the tree is balanced, but up to n − 1 steps when it has become a chain.",
          syntax: "left subtree < node < right subtree",
        },
        deeper:
          "Why inorder is sorted: inorder prints the left subtree, then the node, then the right subtree. Every key on the left is smaller than the node and every key on the right is larger, so if each subtree comes out sorted (true for the smaller trees, by induction), the whole output is sorted. Why the shape matters: the BST rule says nothing about balance. Inserting 10, 20, 30, 40 in that order gives a chain in which every node has only a right child, the height is 3, and a search becomes a linear scan. Self-balancing trees such as AVL and red–black trees add rotations to keep the height O(log n).",
        memory: [
          "Complexity: search, insert and delete are O(h): O(log n) when balanced, O(n) for a chain (for example, keys inserted in sorted order).",
          "Example: root 50, left 30, right 70.",
          "The rule is about whole subtrees, not just children: in 50 (30 (20, 60), 70), the 60 is wrong even though 60 > 30, because it sits in 50’s left subtree.",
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
        summary: "Search: start at the root; equal means found, smaller goes left, larger goes right, and reaching NULL means absent. Insert is the same walk: the new key’s only correct place is the NULL where an unsuccessful search for it ends, so it is attached there as a leaf. Both are O(h).",
        demo: "daa-t-insert",
        definition: {
          term: "BST search and insert",
          text: "At each node compare x with the node’s data: equal means found; smaller means x can only be in the left subtree; larger means it can only be in the right subtree. If the walk reaches NULL, x is not in the tree. To insert, do the same walk while remembering the parent, and when cur becomes NULL attach the new node as the parent’s left or right child. The new node is always a leaf, no existing node moves, and the BST rule still holds because the key went to the correct side of every ancestor.",
        },
        deeper:
          "Why reaching NULL proves x is absent: at every node the comparison showed that x could only be on the side the walk took, so every skipped subtree was ruled out. The walk ends at the one place where x would have to be, and that place is empty. Insert puts x in exactly that place, so a later search for x follows the same path and finds it. The insertion order decides the shape: building a BST from n keys costs about O(n log n) for a mixed order but O(n²) for sorted input, because the i-th key walks down a chain of length i.",
        memory: [
          "Complexity: search and insert are O(h), where h is the height, because they follow one root-to-NULL path.",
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
        summary: "All three use the BST order instead of visiting every node. Maximum: larger keys are to the right, so go right until there is no right child. Kth smallest: inorder visits keys in ascending order, so the kth visit is the answer. LCA of p and q: walk down while both are on the same side; the first node that splits them (or equals one of them) is the LCA.",
        demo: "daa-t-queries",
        definition: {
          term: "Lowest common ancestor (LCA)",
          text: "The lowest common ancestor of p and q is the deepest node that has both of them in its subtree (a node counts as its own ancestor). In a BST, if both values are smaller than the node, both lie in the left subtree, so the LCA is there; if both are larger, it is in the right subtree. Otherwise p and q lie on different sides of the node (or one equals it), so no lower node can be above both, and the current node is the LCA.",
        },
        deeper:
          "Maximum: a node with a right child is not the maximum, because that child is larger. The rightmost node has only smaller keys on its left, and every ancestor on the path is smaller because the walk went right from it. The minimum is the mirror case (leftmost). LCA: the ancestors of p are the nodes on the root-to-p path, and the same for q. While both values are on the same side, the two paths share the next node too. The first node with min(p, q) ≤ node ≤ max(p, q) is where the paths separate, so it is the deepest node they share. Kth smallest: because inorder is ascending, when a node is visited all smaller keys have already been visited, so the visit count is the node’s rank; stopping at k avoids walking the rest of the tree.",
        memory: [
          "Complexity: maximum O(h) and LCA O(h), each one downward path; kth smallest O(h + k): down to the smallest key, then k visits.",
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
        summary: "The leaves of a tree are the leaves of its left subtree plus the leaves of its right subtree. So an empty subtree counts 0 and a leaf counts 1 (the base cases), and any other node returns left + right, worked out bottom-up in O(n).",
        demo: "daa-t-leaves",
        definition: {
          term: "Counting leaves",
          text: "A leaf has no children and counts 1; an empty tree counts 0. Any other node is not a leaf itself, so its count is the sum of its two subtrees’ counts. The two subtrees share no nodes, so every leaf is counted exactly once.",
          syntax: "countLeaves(node) = countLeaves(left) + countLeaves(right)",
        },
        deeper:
          "Both base cases are needed. Without the NULL case the code would fail on a node with only one child; without the leaf case every answer would be 0, because the recursion would only ever add zeros. This is the same bottom-up pattern as height; only the combine step differs (1 + max for height, + for leaves). A related fact: in a full binary tree, where every node has 0 or 2 children, the number of leaves is the number of internal nodes + 1.",
        memory: [
          "Complexity: O(n), each node visited once with O(1) work.",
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
