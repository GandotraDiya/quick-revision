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
        summary: "A chain of nodes that keeps its order with pointers, not memory positions. Each node holds data and a next pointer; head is the only way in, and the last node points to NULL to mark the end.",
        demo: "daa-l-node",
        definition: {
          term: "Singly linked list",
          text: "A singly linked list is a chain of nodes where each node has data and a next pointer to the following node; the first node is the head and the last points to NULL. Because the order is stored in the pointers, nodes can live anywhere in memory, and changing the order means changing arrows, not moving data. The price is that there is no index: to reach a node you must follow next from the head.",
          syntax: "head → [10 | •] → [20 | •] → [30 | NULL]",
        },
        memory: [
          "Complexity: reaching the k-th node means walking k steps from the head, O(n) in the worst case.",
          "Why NULL matters: a traversal stops at NULL; without it the walk would never know the list has ended.",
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
          text: "An array uses one continuous block, so the address of a[i] is computed directly (start + i × element size) and access is O(1). But its order is its memory order, so inserting at the front means shifting every element. Linked list nodes can be anywhere in memory and are joined by pointers: the order can be changed in O(1) by redirecting arrows, but reaching the i-th node means walking from the head, O(n).",
        },
        deeper:
          "Every row of the comparison comes from one fact: whether the elements sit side by side. Side by side (array) means address arithmetic, so a[i] is O(1), but there is no gap to put a new first element into, so all n elements shift: O(n). Scattered nodes (linked list) mean no arithmetic is possible, so finding item i needs i steps from head, but a new first node just needs newNode.next = head and head = newNode: O(1). Also note the memory cost: each list node stores an extra pointer, and its scattered nodes make poorer use of the CPU cache than an array. Choose an array when you read by index often; choose a list when you insert or delete at the front (or at a node you already hold) often.",
        memory: [
          "Complexity: access a[i] O(1) (address arithmetic) vs walking from the head O(n).",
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
        summary: "Inserting is re-pointing two arrows: first the new node's next, then the arrow into it. At the beginning: newNode.next = head, head = newNode, O(1). After position p: walk to the p-th node first, so O(p).",
        demo: "daa-l-insert",
        definition: {
          term: "Insertion",
          text: "To insert at the beginning, the new node points to the old first node and then becomes the head; no traversal is needed. To insert after position p, walk to the p-th node (cur), set newNode.next = cur.next, then cur.next = newNode. The new node's own arrow is always set first, because the arrow being redirected is the only link to the rest of the list. The walk is the only costly part; the linking is O(1).",
          syntax: "newNode.next = cur.next; cur.next = newNode",
        },
        deeper:
          "Why the order of the two assignments matters: if cur.next = newNode ran first, cur's old next node would have no pointer to it any more, so newNode.next = cur.next would just make the new node point to itself and the rest of the list would be lost. Setting newNode.next first means that for a moment two arrows point to the same node, which is harmless. Why “Invalid position”: if cur becomes NULL while walking, the list has fewer than p nodes; reading cur.next then would follow a NULL pointer and crash, so the algorithm checks and stops. Compared with an array, a list never shifts elements, but it cannot jump to position p either; insertion at the end is O(n) unless a tail pointer is kept.",
        memory: [
          "Complexity: at the beginning O(1); after position p O(p), because of the walk.",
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
        summary: "To delete a node, change the one arrow that points to it so it skips the node. That arrow belongs to the node before it, so walk there (a singly linked list cannot step back). Position 1 is special because its arrow is head itself.",
        demo: "daa-l-delete",
        definition: {
          term: "Deletion",
          text: "A node is removed by making the arrow into it skip over it. That arrow is the next pointer of the node before it, so walk to the node just before position p and set prev.next = prev.next.next. Position 1 has no node before it; the arrow into it is head, so head = head.next. To delete the last node, walk to the second-last node (cur.next.next is NULL) and set cur.next = NULL.",
          syntax: "prev.next = prev.next.next",
        },
        deeper:
          "Why stop one node early: in a singly linked list you can only move forwards. If you walked onto the node to delete, you would have no way back to the node whose arrow must change. So the walk stops at prev (or at the second-last node for delete-last, by looking two nodes ahead). Why the rest of the list survives: prev.next.next is the deleted node's old next, so everything after it is still reachable. Why the checks: an empty list, p beyond the length, or a one-node list would otherwise make the code follow a NULL pointer. Cost: the unlink is O(1), but the walk is O(p), and for the last node O(n). In C, the unlinked node should also be freed.",
        memory: [
          "Complexity: delete at position p O(p); delete the last node O(n), because of the walk.",
          "Why stop one node early: the node before owns the only arrow into the node being removed.",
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
        summary: "A list can only be read in order, so every traversal walks from the head with cur until NULL. Search can stop at the first match; count must see every node; recursion prints the list backwards by printing on the way back from NULL, without touching the links.",
        demo: "daa-l-traverse",
        definition: {
          term: "Traversal",
          text: "Visit nodes from the head by following next pointers until NULL; there is no other way to reach them. Search stops at the first node equal to x and returns its position, or −1 after reaching NULL. Count cannot stop early, since a later node might also match. The recursive print first prints the rest of the list backwards and then prints the current node, so the call stack remembers the nodes on the way down and prints them on the way back up.",
          syntax: "cur = head; while cur != NULL: …; cur = cur.next",
        },
        deeper:
          "Why printReverse is correct (induction on the length): for an empty list (NULL) it prints nothing, which is right. For a list starting at node, assume printReverse(node.next) prints all later nodes in reverse; printing node.data after that puts node last, which is exactly the reverse order. Why search cannot use binary search even on a sorted list: binary search needs to jump to the middle in O(1), but a list needs about n/2 steps to get there. Cost: search is 1 step in the best case and n in the worst, O(n); count is always exactly n steps; printReverse is O(n) time and O(n) stack space, one waiting call per node, so very long lists can overflow the stack.",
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
        summary: "Reverse without moving any data: walk once and turn every next pointer backwards. prev heads the part already reversed, cur heads the part still to do, and nxt saves that part before cur's arrow is flipped. At the end, head = prev. O(n) time, O(1) space.",
        demo: "daa-l-reverse",
        definition: {
          term: "Iterative reversal",
          text: "Walk through the list once and turn every next pointer backwards, keeping three pointers. prev is the first node of the already-reversed part, cur is the first node still to be reversed, and nxt saves cur.next before it is overwritten, because after the flip it is the only link to the rest of the list. Each step moves one node from the “to do” part to the reversed part.",
          syntax: "nxt = cur.next; cur.next = prev; prev = cur; cur = nxt",
        },
        deeper:
          "Correctness by invariant: before each loop, the nodes already visited form a reversed list headed by prev (ending in NULL), and the unvisited nodes form the original list headed by cur. One iteration flips cur's arrow onto prev, so cur joins the reversed part; then prev and cur both move one step, and the invariant holds again. At the start the reversed part is empty (prev = NULL). When cur becomes NULL the unvisited part is empty, so the whole list is reversed and prev is its first node, which is why head = prev and not cur. Cost: each node is handled once with four assignments, O(n) time, and only three pointers are used, O(1) extra space. A recursive reversal is also O(n) time but uses O(n) stack space.",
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
        summary: "slow moves 1 node and fast moves 2, so fast is always twice as far along. When fast reaches the end, slow has gone half way: the middle. If there is a cycle, fast never reaches an end and gains one node per step, so it must catch slow.",
        demo: "daa-l-slowfast",
        definition: {
          term: "Floyd's method",
          text: "Move slow one step and fast two steps. Middle node: after k steps slow is at index k and fast at 2k, so when fast reaches the end, slow is at the middle, found in one pass without knowing the length. Cycle detection: if there is no cycle, fast reaches NULL first. If there is a cycle, both pointers end up inside it, and fast gains exactly one node on slow every step, so the gap shrinks to 0 and they must meet.",
          syntax: "slow = slow.next; fast = fast.next.next",
        },
        deeper:
          "Why fast cannot jump over slow: inside the cycle, measure the gap as the number of steps fast needs to reach slow going forwards. Each step slow moves 1 and fast moves 2, so the gap drops by exactly 1. It goes g, g − 1, …, 1, 0, so it must hit 0, and because the gap is less than the cycle length when slow enters, they meet before slow completes one lap. Without a cycle, fast is always ahead of slow and reaches NULL, so the method returns false. Cost: O(n) time and O(1) extra space. The naive method stores every visited node in a set and checks for a repeat, which is also O(n) time but needs O(n) extra space. For the middle of an even-length list, this loop returns the second of the two middle nodes.",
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
        title: "Common elements of two sorted lists (dummy node)",
        summary: "Find the values common to two sorted lists by walking them together. Equal values go to the result; otherwise the smaller value moves on, because it is smaller than everything left in the other list. A dummy node starts the result so the first node needs no special case. O(m + n).",
        demo: "daa-l-merge",
        definition: {
          term: "Dummy node",
          text: "A dummy node is a spare first node of the result list that holds no real data. tail starts at it, every result node is attached with tail.next = new node, and dummy.next is returned. Without it, adding the first node would need separate code (the result's head is still NULL); with it, the first node is attached exactly like every other one.",
          syntax: "dummy = new node; tail = dummy … return dummy.next",
        },
        deeper:
          "Why moving the smaller value is safe: if l1.data < l2.data, every value still in l2 is at least l2.data (l2 is sorted), so l1.data cannot appear in l2 and can be skipped; the same holds the other way round. Equal values are common, so they are copied once and both pointers move on. When either list runs out, nothing left in the other list can be common. So every common value is found, in sorted order. Cost: every step moves at least one pointer, so there are at most m + n steps: O(m + n) time, compared with O(m·n) for checking every pair. The same dummy-and-tail pattern is used to merge two sorted lists into one.",
        memory: [
          "Complexity: O(m + n), because every step moves at least one pointer forward.",
          "Why skip the smaller value: it is smaller than everything left in the other list, so it can never match.",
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
