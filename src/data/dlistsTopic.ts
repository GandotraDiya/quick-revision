import type { Topic } from "../types";
import { dlistsQuestions } from "./dlists";
import { checkTopics } from "./ennounsTopic";
import { PSEUDO, qc } from "./daaShared";

export const dlistsTopics: Topic[] = [
  {
    id: "dlists",
    title: "Linked Lists",
    summary: "Nodes joined by next pointers: insert and delete by redirecting arrows, traverse from the head, reverse in place, find the middle and detect a cycle with slow and fast pointers, and merge with a dummy node.",
    counts: { total: 15, foundational: 4, applied: 11, important: 0 },
    concepts: [
      {
        id: "daa-l-node",
        title: "Singly linked list and nodes",
        summary: "A chain of nodes. Each node holds data and a next pointer; head is the first node and the last one points to NULL.",
        demo: "daa-l-node",
        definition: {
          term: "Singly linked list",
          text: "A singly linked list is a chain of nodes where each node points to the next one; the first node is the head and the last points to NULL. Each node has data and a next pointer.",
          syntax: "head → [10 | •] → [20 | •] → [30 | NULL]",
        },
        memory: [
          "Complexity: reaching a node means walking from the head, O(n).",
          "Node = data + next pointer.",
          "head points to the first node; the last node's next is NULL.",
          "Example: head → [10 | •] → [20 | •] → [30 | NULL].",
        ],
        syntax: "head → [10 | •] → [20 | •] → [30 | NULL]",
        syntaxLabel: { heading: "Picture", panel: "List" },
        questionIds: ["dlists-q1"],
        searchTerms: ["linked list", "node", "next pointer", "head", "NULL", "singly linked list"],
      },
      {
        id: "daa-l-array",
        title: "Array vs linked list",
        summary: "An array is one continuous block with O(1) access by index. A linked list is nodes joined by pointers: O(n) to reach a node, but O(1) to insert at the beginning.",
        demo: "daa-l-array",
        definition: {
          term: "Array vs linked list",
          text: "An array uses one continuous block and gives direct access a[i] in O(1). Linked list nodes can be anywhere in memory, are joined by pointers, and must be traversed from the head, O(n).",
        },
        memory: [
          "Complexity: access a[i] O(1) vs walking from the head O(n).",
          "Inserting at the beginning: O(1) in a linked list, O(n) in an array because elements shift.",
          "Array memory: one continuous block. List memory: nodes anywhere, joined by pointers.",
        ],
        comparisons: [
          {
            title: "Array vs linked list",
            headers: ["", "Array", "Linked list"],
            rows: [
              ["Memory", "One continuous block", "Nodes anywhere in memory, joined by pointers"],
              ["Access the i-th item", "a[i] directly, O(1)", "Traverse from the head, O(n)"],
              ["Insert at the beginning", "O(n): elements shift", "O(1): two pointers change"],
            ],
            memory: "Array: fast to read. List: fast to insert at the front.",
          },
        ],
        questionIds: ["dlists-q2"],
        searchTerms: ["array vs linked list", "continuous block", "direct access", "traverse", "shift"],
      },
      {
        id: "daa-l-insert",
        title: "Insertion: at the beginning, after position p",
        summary: "At the beginning: newNode.next = head, then head = newNode, O(1). After position p: walk to the p-th node, then link the new node in between, O(p).",
        demo: "daa-l-insert",
        definition: {
          term: "Insertion",
          text: "To insert at the beginning, the new node becomes the head and points to the old first node; no traversal is needed. To insert after position p, walk to the p-th node, then link the new node in between that node and its old next node.",
          syntax: "newNode.next = cur.next; cur.next = newNode",
        },
        memory: [
          "Complexity: at the beginning O(1); after position p O(p).",
          "List 20 → 30, insert 10: newNode(10).next = 20, head = 10 → 10 → 20 → 30.",
          "10 → 20 → 30, insert 25 after position 2: 25.next = 30; 20.next = 25 → 10 → 20 → 25 → 30.",
          "Order matters: set newNode.next first, then cur.next, or the rest of the list is lost.",
          "Inserting at the end without a tail pointer is O(n).",
        ],
        syntax: "newNode = create node\nnewNode.data = x\nnewNode.next = head\nhead = newNode\n\ncur = head\nfor i = 1 to p-1:\n    if cur == NULL: break\n    cur = cur.next\nif cur == NULL: print \"Invalid position\"; return\nnewNode.data = x\nnewNode.next = cur.next\ncur.next = newNode",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Two kinds of insertion",
            headers: ["", "At the beginning (Q5)", "After position p (Q9)"],
            rows: [
              ["Walk needed", "No", "Yes, to the p-th node"],
              ["Pointers changed", "newNode.next, head", "newNode.next, cur.next"],
              ["Time", "O(1)", "O(p)"],
            ],
            memory: "Link the new node first, then point to it.",
          },
        ],
        questionIds: ["dlists-q3", "dlists-q5", "dlists-q9"],
        searchTerms: ["insert at beginning", "insert after position", "newNode", "head = newNode", "O(1)", "O(p)"],
      },
      {
        id: "daa-l-delete",
        title: "Deletion: at position p, last node",
        summary: "Walk to the node just before the one to remove and link it past it. Deleting position 1 changes the head; deleting the last node stops at the second-last.",
        demo: "daa-l-delete",
        definition: {
          term: "Deletion",
          text: "Walk to the node just before position p and link it past the node being removed (prev.next = prev.next.next). Position 1 is a special case that changes the head. To delete the last node, walk to the second-last node and set its next to NULL.",
          syntax: "prev.next = prev.next.next",
        },
        memory: [
          "Complexity: delete at position p O(p); delete the last node O(n).",
          "10 → 20 → 30 → 40, p = 3: prev stops at 20; 20.next = 40 → 10 → 20 → 40.",
          "5 → 10 → 15: cur stops at 10 (because 10.next.next is NULL); 10.next = NULL → 5 → 10.",
          "p = 1: head = head.next.",
          "A list with one node becomes empty when its last node is deleted.",
        ],
        syntax: "if head == NULL or p < 1: return\nif p == 1: head = head.next; return\nprev = head\nfor i = 1 to p-2:\n    if prev.next == NULL: return      // p is beyond the list\n    prev = prev.next\nif prev.next != NULL:\n    prev.next = prev.next.next",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Delete at position p vs delete the last node",
            headers: ["", "At position p (Q6)", "Last node (Q7)"],
            rows: [
              ["Stop at", "The node before position p", "The second-last node"],
              ["Change", "prev.next = prev.next.next", "cur.next = NULL"],
              ["Special case", "p = 1 changes the head", "One node: head = NULL"],
              ["Time", "O(p)", "O(n)"],
            ],
            memory: "Always stop one node early.",
          },
        ],
        questionIds: ["dlists-q6", "dlists-q7"],
        searchTerms: ["delete node", "delete at position", "delete last node", "prev.next = prev.next.next", "second-last"],
      },
      {
        id: "daa-l-traverse",
        title: "Traversal: search, count, print in reverse",
        summary: "Walk from the head with cur until NULL. Searching returns a position, counting adds up matches, and recursion prints the list backwards without touching the links.",
        demo: "daa-l-traverse",
        definition: {
          term: "Traversal",
          text: "Visit every node from the head by following next pointers until NULL. Search stops when the value is found; count visits every node; the recursive print goes to the end first and prints on the way back, so the call stack remembers the nodes.",
          syntax: "cur = head; while cur != NULL: …; cur = cur.next",
        },
        memory: [
          "Complexity: search and count O(n); print in reverse O(n) time and O(n) stack space.",
          "Search 8 → 3 → 6 → 2: x = 6 → returns 3; x = 9 → returns −1.",
          "Count 4 → 7 → 4 → 1 → 4 with x = 4 → returns 3.",
          "printReverse on 1 → 2 → 3 prints 3 2 1, and the list stays 1 → 2 → 3.",
        ],
        syntax: "pos = 1; cur = head\nwhile cur != NULL:\n    if cur.data == x: return pos\n    pos = pos + 1\n    cur = cur.next\nreturn -1\n\nprintReverse(node):\n    if node == NULL: return\n    printReverse(node.next)\n    print node.data",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Three traversals",
            headers: ["", "Search (Q14)", "Count (Q12)", "Print in reverse (Q15)"],
            rows: [
              ["Stops", "When x is found or at NULL", "At NULL", "At NULL, then returns"],
              ["Returns", "Position (1-based) or −1", "Number of matches", "Nothing; prints"],
              ["Extra space", "O(1)", "O(1)", "O(n) call stack"],
            ],
            memory: "Iterate to visit; recurse to visit backwards.",
          },
        ],
        questionIds: ["dlists-q12", "dlists-q14", "dlists-q15"],
        searchTerms: ["traversal", "search linked list", "count occurrences", "print in reverse", "recursion", "call stack"],
      },
      {
        id: "daa-l-reverse",
        title: "Reversing a list",
        summary: "Walk once with prev, cur and nxt, turning every next pointer backwards. At the end, head = prev.",
        demo: "daa-l-reverse",
        definition: {
          term: "Iterative reversal",
          text: "Walk through the list once and turn every next pointer backwards, keeping three pointers: prev, cur and nxt. nxt saves the rest of the list before cur.next is changed.",
          syntax: "nxt = cur.next; cur.next = prev; prev = cur; cur = nxt",
        },
        memory: [
          "Complexity: O(n) time, O(1) extra space.",
          "1 → 2 → 3: after the loop 3 → 2 → 1 and head = 3.",
          "Save nxt first; otherwise the rest of the list is lost when cur.next changes.",
          "The loop ends when cur is NULL; prev is then the new head.",
        ],
        syntax: "prev = NULL; cur = head\nwhile cur != NULL:\n    nxt = cur.next\n    cur.next = prev\n    prev = cur\n    cur = nxt\nhead = prev",
        syntaxLabel: PSEUDO,
        questionIds: ["dlists-q8"],
        searchTerms: ["reverse linked list", "prev", "cur", "nxt", "head = prev"],
      },
      {
        id: "daa-l-slowfast",
        title: "Slow and fast pointers: middle node, Floyd's cycle detection",
        summary: "slow moves 1 node and fast moves 2. When fast reaches the end, slow is at the middle; if there is a cycle, fast catches slow inside it.",
        demo: "daa-l-slowfast",
        definition: {
          term: "Floyd's method",
          text: "Move slow one step and fast two steps. If the list has a cycle, the fast pointer enters it and gains one node on the slow pointer every step, so they must meet; if there is no cycle, fast reaches NULL first.",
          syntax: "slow = slow.next; fast = fast.next.next",
        },
        memory: [
          "Complexity: O(n) time, O(1) space for both.",
          "1 → 2 → 3 → 4 → 5: slow 1, 2, 3 while fast 1, 3, 5 → middle = 3.",
          "Even list 1 → 2 → 3 → 4 returns 3 (the second middle).",
          "1 → 2 → 3 → 4 → back to 2: slow 2, 3, 4 and fast 3, 2, 4 → they meet at 4.",
          "Only O(1) extra memory, unlike storing visited nodes.",
        ],
        syntax: "slow = head; fast = head\nwhile fast != NULL and fast.next != NULL:\n    slow = slow.next\n    fast = fast.next.next\n    if slow == fast: return true\nreturn false",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Middle node vs cycle detection",
            headers: ["", "Middle node (Q10)", "Cycle detection (Q11)"],
            rows: [
              ["Moves", "slow 1, fast 2", "slow 1, fast 2"],
              ["Extra check", "None", "if slow == fast: return true"],
              ["Returns", "slow (the middle)", "true if they meet, false if fast reaches NULL"],
            ],
            memory: "Same loop; the cycle version also checks for a meeting.",
          },
        ],
        questionIds: ["dlists-q4", "dlists-q10", "dlists-q11"],
        searchTerms: ["slow and fast pointers", "middle node", "Floyd", "cycle detection", "tortoise and hare", "loop"],
      },
      {
        id: "daa-l-merge",
        title: "Merging sorted lists with a dummy node",
        summary: "Walk two sorted lists together. Equal values go to the result; otherwise the smaller side moves on. A dummy node starts the result so the first node needs no special case.",
        demo: "daa-l-merge",
        definition: {
          term: "Dummy node",
          text: "A dummy node is a spare first node of the result list. tail starts at it, every result node is attached with tail.next, and dummy.next is returned. It avoids a special case for the first result node.",
          syntax: "dummy = new node; tail = dummy … return dummy.next",
        },
        memory: [
          "Complexity: O(m + n).",
          "l1 = 1 → 3 → 5 → 7, l2 = 3 → 4 → 7 → 9 → result 3 → 7.",
          "Equal: copy the value, move both lists. Not equal: move the list with the smaller value.",
          "Return dummy.next, not dummy.",
        ],
        syntax: "dummy = new node; tail = dummy\nwhile l1 != NULL and l2 != NULL:\n    if l1.data == l2.data:\n        tail.next = new node(l1.data); tail = tail.next\n        l1 = l1.next; l2 = l2.next\n    else if l1.data < l2.data: l1 = l1.next\n    else: l2 = l2.next\nreturn dummy.next",
        syntaxLabel: PSEUDO,
        questionIds: ["dlists-q13"],
        searchTerms: ["dummy node", "common elements", "merge sorted lists", "tail", "dummy.next"],
      },
    ],
    revision: [
      { label: "Node", text: "data + next pointer; head is first, the last points to NULL.", conceptId: "daa-l-node" },
      { label: "Array vs list", text: "Array: one block, a[i] in O(1). List: pointers, O(n) to reach, O(1) to insert at the front.", conceptId: "daa-l-array" },
      { label: "Insert first", text: "newNode.next = head; head = newNode. O(1).", conceptId: "daa-l-insert" },
      { label: "Insert after p", text: "newNode.next = cur.next; cur.next = newNode. O(p).", conceptId: "daa-l-insert" },
      { label: "Delete", text: "prev.next = prev.next.next; last node: second-last.next = NULL.", conceptId: "daa-l-delete" },
      { label: "Traverse", text: "Search → position or −1; count matches; printReverse prints 3 2 1 for 1 → 2 → 3.", conceptId: "daa-l-traverse" },
      { label: "Reverse", text: "nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; head = prev.", conceptId: "daa-l-reverse" },
      { label: "Slow / fast", text: "Middle of 1…5 is 3; cycle 1→2→3→4→2 meets at 4.", conceptId: "daa-l-slowfast" },
      { label: "Dummy", text: "Common elements of 1→3→5→7 and 3→4→7→9: 3 → 7. Return dummy.next.", conceptId: "daa-l-merge" },
    ],
    quickCheck: [
      qc("dlists-qc1", "In a singly linked list, the next pointer of the last node is:", ["The head", "NULL", "The previous node", "The node itself"], 1, "The first node is the head and the last node points to NULL, which marks the end of the list."),
      qc("dlists-qc2", "Floyd’s method moves the fast pointer by:", ["1 node", "2 nodes", "3 nodes", "n nodes"], 1, "slow moves 1 node and fast moves 2 nodes (fast = fast.next.next), so inside a cycle fast gains one node every step and they meet."),
      qc("dlists-qc3", "A dummy node is used when merging lists to:", ["Save memory", "Avoid a special case for the first node", "Sort the lists", "Detect cycles"], 1, "tail starts at the dummy, so even the first result node is attached with tail.next like every other; dummy.next is returned."),
    ],
  },
];

checkTopics(dlistsTopics, dlistsQuestions);
