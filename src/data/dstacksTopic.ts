import type { Topic } from "../types";
import { dstacksQuestions } from "./dstacks";
import { checkTopics } from "./ennounsTopic";
import { PSEUDO, qc } from "./daaShared";

export const dstacksTopics: Topic[] = [
  {
    id: "dstacks",
    title: "Stacks and Queues",
    summary: "A stack is last in, first out at the top; a queue is first in, first out from front to rear. Build them with arrays (with overflow, underflow and a circular wrap) or linked lists, and use a stack for brackets, postfix, infix to postfix, the next smaller element and a max stack.",
    counts: { total: 15, foundational: 5, applied: 10, important: 0 },
    concepts: [
      {
        id: "daa-s-lifo",
        title: "Stack vs queue: LIFO and FIFO",
        summary: "A stack adds and removes at the same end, the top, so the newest item always leaves first: last in, first out. A queue adds at the rear and removes from the front, so the oldest item leaves first: first in, first out. Use a stack when the most recent thing must be handled first, and a queue when things must be served in arrival order.",
        demo: "daa-s-lifo",
        definition: {
          term: "Stack and queue",
          text: "Stack: LIFO (last in, first out); insertion (push) and deletion (pop) happen at the same end, the top, so each new item covers the older ones and must leave before them. Queue: FIFO (first in, first out); insertion (enqueue) at the rear, deletion (dequeue) at the front, so each new item stands behind the older ones and leaves after them.",
        },
        memory: [
          "Complexity: push, pop, enqueue and dequeue are each O(1), because each one works at an end and moves only one pointer (top, front or rear).",
          "Stack = LIFO: push and pop at the top. It reverses the order of arrival.",
          "Queue = FIFO: enqueue at the rear, dequeue at the front. It keeps the order of arrival.",
          "Undo in an editor uses a stack (the latest action is undone first); a print queue uses a queue (the first job sent is printed first).",
        ],
        deeper:
          "Both structures restrict access to the ends on purpose. Because nobody can insert or delete in the middle, nothing ever has to be shifted, so every operation is O(1). The only choice is which end items leave from. Leaving from the same end as they entered (stack) reverses the order: push 1, 2, 3 and pops give 3, 2, 1. Leaving from the opposite end (queue) keeps the order: dequeues give 1, 2, 3. So ask of any problem: must the most recent item be dealt with first (nested brackets, function calls, undo, backtracking) or the earliest (scheduling, buffering, breadth-first search)?",
        comparisons: [
          {
            title: "Stack vs queue",
            headers: ["", "Stack", "Queue"],
            rows: [
              ["Order", "LIFO (last in, first out)", "FIFO (first in, first out)"],
              ["Insert", "push, at the top", "enqueue, at the rear"],
              ["Delete", "pop, from the top", "dequeue, from the front"],
              ["Example", "Undo in an editor", "A print queue"],
            ],
            memory: "Stack: one end. Queue: in at the rear, out at the front.",
          },
        ],
        questionIds: ["dstacks-q1"],
        searchTerms: ["stack", "queue", "LIFO", "FIFO", "push", "pop", "enqueue", "dequeue", "top", "front", "rear"],
      },
      {
        id: "daa-s-array",
        title: "Array stack, overflow and underflow",
        summary: "A stack only ever touches its newest item, so an array plus one index is enough: top is the index of the last element, −1 when empty. Push on a full stack (top == MAX − 1) is overflow; pop on an empty stack (top == −1) is underflow. Both checks stop top from pointing outside the array.",
        demo: "daa-s-array",
        definition: {
          term: "Overflow and underflow",
          text: "Overflow: trying to push onto a full stack (array stack with top == MAX − 1); the next place, s[MAX], does not exist. Underflow: trying to pop from an empty stack (top == −1); there is no item to return.",
          syntax: "full: top == MAX-1    empty: top == -1",
        },
        memory: [
          "Complexity: push, pop and peek are each O(1): one check and one change to top, and no element is ever moved.",
          "top starts at −1 because the number of items is top + 1. push does top = top + 1 then s[top] = x; pop reads s[top] then does top = top − 1.",
          "MAX = 2, push 1, push 2, push 3 → overflow on the third push.",
          "MAX = 3: push 5, push 8, pop, push 3, push 9 → [5, 3, 9], top = 2, peek returns 9.",
        ],
        syntax: 'push(x): if top == MAX-1: print "Overflow"; return\n         top = top + 1; s[top] = x\npop():   if top == -1: print "Underflow"; return\n         x = s[top]; top = top - 1; return x\npeek():  if top == -1: print "Stack empty"; return\n         return s[top]',
        syntaxLabel: PSEUDO,
        deeper:
          "Why it is correct: the invariant is “s[0 … top] are exactly the items, oldest at s[0], newest at s[top]”. push keeps it by moving top up one place and writing there; pop keeps it by reading s[top] and moving top down. Nothing else changes, so the newest item is always at s[top] and pop always returns it (LIFO). The checks must come before top moves: a push on a full stack would write s[MAX], outside the array, and a pop on an empty stack would read s[−1]. A popped value is not erased; it just lies above top, where the next push overwrites it. The trade-off of the array version is space: MAX places are reserved even when few are used, and the stack cannot grow beyond MAX.",
        comparisons: [
          {
            title: "Overflow vs underflow",
            headers: ["", "Overflow", "Underflow"],
            rows: [
              ["Operation", "push", "pop (or peek)"],
              ["Condition", "top == MAX − 1 (full)", "top == −1 (empty)"],
              ["Example", "MAX = 2: push 1, push 2, push 3", "pop on an empty stack"],
            ],
            memory: "Over = too full to push. Under = too empty to pop.",
          },
        ],
        questionIds: ["dstacks-q2", "dstacks-q5"],
        searchTerms: ["array stack", "overflow", "underflow", "top", "MAX", "peek", "push", "pop"],
      },
      {
        id: "daa-s-linked",
        title: "Linked-list stack and queue",
        summary: "In a singly linked list the head is the only place you can add and remove in O(1), so a linked-list stack makes the head its top. A linked-list queue needs two ends: it enqueues at rear (reached directly through the rear pointer) and dequeues at front (the head). All operations are O(1) and there is no fixed size limit.",
        demo: "daa-s-linked",
        definition: {
          term: "Linked-list stack and queue",
          text: "In a linked-list stack the top of the stack is the head of the list, so push and pop work at the head in O(1), and there is no fixed size limit. In a linked-list queue, insert at the rear and delete from the front so both operations are O(1); deleting at the rear would need the node before rear, which takes an O(n) walk. When the last node is removed, rear must also become NULL.",
        },
        memory: [
          "Complexity: each operation O(1), because each changes only one or two pointers at an end; no walk through the list is needed.",
          "Stack: newNode.next = top; top = newNode. Pop: top = top.next.",
          "push 10, push 20, pop, push 30 → 30 → 10; peek returns 30.",
          "Queue: enqueue 5, 7 → front 5, rear 7; dequeue → 5; dequeue → 7 and now front = rear = NULL.",
          "When the last node leaves a queue, set rear = NULL too; otherwise rear points at a removed node and the next enqueue is lost.",
        ],
        syntax: 'push(x): newNode.data = x; newNode.next = top; top = newNode\npop():   if top == NULL: print "Underflow"; return\n         x = top.data; top = top.next; return x\npeek():  if top == NULL: print "Stack empty"; return\n         return top.data',
        syntaxLabel: PSEUDO,
        deeper:
          "Stack: each push links the new node in front of the old head, so the list always runs newest → oldest and the head is the newest item; pop removes the head, which gives LIFO. The order of the two assignments matters: newNode.next = top must come before top = newNode, or the rest of the list is lost. Queue: new nodes are linked after rear, so the list runs oldest → newest from front to rear, and removing front gives FIFO. Why not the other way round? In a singly linked list, removing the last node needs the node before it, which can only be found by walking from the head in O(n). Adding at rear and removing at front avoids that, so both are O(1). Compared with an array, there is no overflow from a fixed MAX (only underflow, and running out of memory), but each item costs one extra pointer.",
        comparisons: [
          {
            title: "Linked-list stack vs linked-list queue",
            headers: ["", "Stack (Q9)", "Queue (Q11)"],
            rows: [
              ["Pointers", "top (the head)", "front and rear"],
              ["Insert", "At the head: newNode.next = top", "At the rear: rear.next = newNode"],
              ["Delete", "From the head: top = top.next", "From the front: front = front.next"],
              ["Empty check", "top == NULL", "front == NULL"],
            ],
            memory: "Stack uses one end of the list; queue uses both ends.",
          },
        ],
        questionIds: ["dstacks-q9", "dstacks-q11"],
        searchTerms: ["linked list stack", "linked list queue", "front", "rear", "top", "no size limit"],
      },
      {
        id: "daa-s-circular",
        title: "Circular queue",
        summary: "In a plain array queue, dequeue leaves empty slots at the start that rear can never reach again. A circular queue treats the array as a ring: indexes wrap with % N, so freed slots are reused. front, rear and count track it: full when count == N, empty when count == 0, so all N slots can be used.",
        demo: "daa-s-circular",
        definition: {
          term: "Circular queue",
          text: "An array queue in which the slot after N − 1 is slot 0, so both front and rear move with (i + 1) % N. Keep front, rear and count. The queue is full when count == N and empty when count == 0. count is needed because front and rear alone are in the same position when the queue is empty and when it is full; without count, one slot must be left unused to tell the two apart.",
          syntax: "rear = (rear + 1) % N",
        },
        memory: [
          "Complexity: each operation O(1): one check, one % and one array access; no element is shifted.",
          "Start: front = 0; rear = −1; count = 0.",
          "Size 5, rear = 4 → next index (4 + 1) % 5 = 0: the queue wraps to the start.",
          "N = 3: enqueue 1, 2, 3; dequeue → 1 (front = 1); enqueue 4 → rear = (2 + 1) % 3 = 0, so 4 reuses slot 0.",
        ],
        syntax: 'initially: front = 0; rear = -1; count = 0\nenqueue(x): if count == N: print "Overflow"; return\n            rear = (rear + 1) % N; q[rear] = x; count = count + 1\ndequeue():  if count == 0: print "Underflow"; return\n            x = q[front]; front = (front + 1) % N; count = count - 1\n            return x',
        syntaxLabel: PSEUDO,
        deeper:
          "The problem: in a linear array queue, front moves right on every dequeue and rear moves right on every enqueue. Once rear reaches N − 1, no more items fit, even if dequeues have emptied slots 0, 1, … at the start. Shifting all items left on every dequeue would fix it but costs O(n). The circular queue fixes it in O(1): (i + 1) % N equals i + 1 except at i = N − 1, where it gives 0, so rear simply continues into the freed slots. Why it is correct: the items always occupy count consecutive slots going round the ring from front, oldest at front and newest at rear. enqueue extends this run by one slot at rear, dequeue shortens it by one slot at front, so FIFO order is kept even after wrapping. The overflow check (count == N) runs before rear moves, so rear never lands on a slot still in use.",
        questionIds: ["dstacks-q4", "dstacks-q8"],
        searchTerms: ["circular queue", "wrap", "% N", "modulo", "front", "rear", "count"],
      },
      {
        id: "daa-s-apps",
        title: "Applications: balanced brackets, postfix evaluation, infix to postfix",
        summary: "A stack fits any problem where the most recent unfinished item must be finished first. Brackets: the last bracket opened must close first. Postfix: an operator uses the two most recent values (pop b then a, push a op b). Infix to postfix: an operator waits on the stack until no waiting operator should be applied before it.",
        demo: "daa-s-apps",
        definition: {
          term: "Stack applications",
          text: "A stack is used wherever work is nested, so that the item started last must be finished first: checking balanced brackets; evaluating postfix expressions and converting infix to postfix; function calls and recursion (the call stack, where the most recently called function returns first); undo/back operations, e.g. the browser back button.",
        },
        memory: [
          "Complexity: each algorithm is O(n), because every token is read once and pushed and popped at most once.",
          "Brackets: a closing bracket must match the top, the most recent unmatched opener, and the stack must be empty at the end. “{[()]}” balanced; “([)]” (crossed pairs) and “((” (never closed) not balanced.",
          "Postfix: the first value popped is the right operand, because it was pushed last. 5 3 + 8 2 − * = 48; 6 2 / 3 + = 6.",
          "Infix to postfix: operands go straight out (their order never changes); an operator first pops operators of greater or equal precedence, because those must be applied before it. A + B * C → A B C * +.",
        ],
        deeper:
          "Balanced brackets: correct nesting means every closer belongs to the most recently opened bracket that is still open. The stack holds exactly the open brackets, newest on top, so checking the top is enough. Two failures are possible: a closer that does not match the top (pairs cross, as in “([)]”), and openers left at the end (as in “((”). Counting brackets cannot catch the first kind. Postfix evaluation: each operator comes right after its operands, so its operands are the two most recent unused values, the top two of the stack. a was pushed before b, so b comes off first; this matters for − and /. Each operator turns two values into one, so a valid expression ends with exactly one value. Infix to postfix: operand order is the same in both forms, so only operators need to be held back. An operator cannot be output before its right operand, so it waits. When a new operator arrives, any waiting operator of higher precedence, or equal precedence (left to right), must be applied first, so it is output now. This keeps the stack in increasing precedence from bottom to top above each ‘(’, and ‘(’ separates a bracketed part until its ‘)’ flushes it.",
        syntax: "for each token t in expression:\n    if t is an operand: push t\n    else:\n        b = pop; a = pop\n        push (a t b)\nreturn pop",
        syntaxLabel: PSEUDO,
        comparisons: [
          {
            title: "Three stack algorithms",
            headers: ["", "Balanced brackets (Q6)", "Postfix evaluation (Q7, Q14)", "Infix to postfix (Q12)"],
            rows: [
              ["Stack holds", "Opening brackets", "Operands (values)", "Operators and '('"],
              ["Push when", "c is '(' or '{' or '['", "t is an operand", "t is '(' or an operator"],
              ["Pop when", "c is a closing bracket", "t is an operator (pop b, then a)", "Higher or equal precedence on top, or ')'"],
              ["Example", "“{[()]}” → balanced", "5 3 + 8 2 − * → 48", "A + B * C → A B C * +"],
            ],
            memory: "Brackets push openers, postfix pushes numbers, infix pushes operators.",
          },
        ],
        questionIds: ["dstacks-q3", "dstacks-q6", "dstacks-q7", "dstacks-q12", "dstacks-q14"],
        searchTerms: ["balanced brackets", "parentheses", "postfix", "infix to postfix", "precedence", "applications of stack", "call stack", "undo"],
      },
      {
        id: "daa-s-nse",
        title: "Next smaller element",
        summary: "For each element, find the first smaller element to its right. Checking every pair is O(n²). Instead, scan left to right with a stack of indexes still waiting for an answer: a new value pops every larger index on top and becomes their answer. Indexes left at the end get −1. This is O(n).",
        demo: "daa-s-nse",
        definition: {
          term: "Next smaller element",
          text: "Keep a stack of indexes whose next smaller element is not yet known. Their values never decrease from bottom to top. When a smaller element arrives, it is the answer for every larger index on top of the stack; popping stops at the first value that is not larger, because everything below it is no larger either.",
        },
        memory: [
          "Complexity: O(n): each index is pushed once and popped at most once, so the inner while loop runs at most n times in total, not n times per element.",
          "a = [4, 8, 5, 2, 25] → result = [2, 5, 2, −1, −1].",
          "The stack holds indexes, not values, so the answer can be written into result[index].",
          "Indexes still on the stack at the end keep −1: no smaller value came after them.",
        ],
        deeper:
          "Why the first value that pops index j is its answer: if any value between j and i were smaller than a[j], it would have popped j earlier. So when a[i] pops j, a[i] is the first smaller value to the right of j. Why popping can stop early: each new value pops all larger values before it is pushed, so the stack’s values never decrease from bottom to top. If the top is ≤ a[i], every index below it is ≤ a[i] too and cannot be answered by a[i]. Why it is O(n) even with a loop inside a loop: count operations per index, not per step. Every index enters the stack once and leaves at most once, so there are at most n pushes and n pops in the whole scan: at most 2n stack operations. This kind of stack, kept in sorted order, is called a monotonic stack; the same idea answers next greater element, previous smaller element and stock-span problems.",
        syntax: "result[i] = -1 for all i; stack = empty\nfor i = 0 to n-1:\n    while stack not empty and a[stack.top] > a[i]:\n        result[stack.pop()] = a[i]\n    push i\nreturn result",
        syntaxLabel: PSEUDO,
        questionIds: ["dstacks-q10"],
        searchTerms: ["next smaller element", "monotonic stack", "stack of indexes", "result -1"],
      },
      {
        id: "daa-s-two",
        title: "Stack using two queues, and max stack",
        summary: "A stack from two queues does the reversing work during push: the new element goes into an empty queue and all older ones are moved behind it, so the newest is always at the front of q1. Push costs O(n) and pop O(1). A max stack keeps a second stack whose top is always the current maximum, because the history of maximums is itself LIFO, so getMax is O(1).",
        demo: "daa-s-two",
        definition: {
          term: "Max stack",
          text: "A second stack keeps the current maximum on its top. It is pushed only when a value is ≥ the current max and popped when that value leaves the main stack. A smaller value can be skipped because the larger value below it cannot leave first, so it is never the maximum while it is in the stack.",
          syntax: "getMax(): return maxStack.top",
        },
        memory: [
          "Complexity: max stack, all operations O(1), with up to O(n) extra space for maxStack. Two queues: push O(n) (every older element is moved once), pop O(1).",
          "Use ≥, not >, when pushing onto maxStack, so duplicate maximums are each counted and popping one copy does not lose the max.",
          "push 3, 7, 5 → main [3, 7, 5], maxStack [3, 7]; getMax = 7; pop 5 → max still 7; pop 7 → maxStack [3], getMax = 3.",
          "Two queues: push 1 → q1 = [1]; push 2 → q2 = [2, 1] → swap → q1 = [2, 1]; pop → 2.",
        ],
        syntax: "push(x): push x onto main\n         if maxStack empty or x >= maxStack.top: push x onto maxStack\npop():   x = main.pop()\n         if x == maxStack.top: maxStack.pop()\n         return x\ngetMax(): return maxStack.top",
        syntaxLabel: PSEUDO,
        deeper:
          "Max stack: the maximum of a stack can only change at the top. A push either raises the maximum or leaves it alone, and a pop either restores the maximum from before that push or leaves it alone. So the maximums form their own last-in, first-out history, and a second stack stores it. Invariant: maxStack.top is always the largest value in main. A value x < current max is skipped, since the larger value below it will still be there for as long as x is. When a value equal to maxStack.top is popped from main, it leaves maxStack too, uncovering the previous maximum. Stack using two queues: a queue removes its oldest element, a stack its newest, so the order must be reversed somewhere. Here push does it: x enters the empty q2, all of q1 (already newest-first) is moved behind it, and the names are swapped, so q1 is newest-first again and pop is one dequeue. Moving n elements makes push O(n). The opposite design (cheap push, and pop moves n − 1 elements to reach the newest) is also valid; one operation must pay O(n) either way.",
        comparisons: [
          {
            title: "Stack using two queues vs max stack",
            headers: ["", "Stack using two queues (Q13)", "Max stack (Q15)"],
            rows: [
              ["Extra structure", "A second queue q2", "A second stack maxStack"],
              ["push", "O(n): move q1 behind x, then swap", "O(1): also push onto maxStack if x ≥ its top"],
              ["pop", "O(1): dequeue(q1)", "O(1): also pop maxStack if x == its top"],
              ["Extra answer", "None", "getMax = maxStack.top in O(1)"],
            ],
            memory: "Two queues: push pays. Max stack: a helper stack remembers the max.",
          },
        ],
        questionIds: ["dstacks-q13", "dstacks-q15"],
        searchTerms: ["stack using two queues", "max stack", "getMax", "auxiliary stack", "q1", "q2"],
      },
    ],
    revision: [
      { label: "LIFO / FIFO", text: "Stack: push and pop at the top. Queue: enqueue at the rear, dequeue at the front.", conceptId: "daa-s-lifo" },
      { label: "Overflow", text: "Push when top == MAX − 1. Underflow: pop when top == −1.", conceptId: "daa-s-array" },
      { label: "Array stack trace", text: "MAX = 3: push 5, 8, pop, push 3, 9 → [5, 3, 9], peek 9.", conceptId: "daa-s-array" },
      { label: "List stack / queue", text: "Stack at the head (top = head). Queue: rear in, front out; last dequeue sets rear = NULL.", conceptId: "daa-s-linked" },
      { label: "Circular queue", text: "rear = (rear + 1) % N; full when count == N. Size 5, rear 4 → next index 0.", conceptId: "daa-s-circular" },
      { label: "Brackets", text: "Push openers; a closer must match the popped top; balanced only if the stack ends empty.", conceptId: "daa-s-apps" },
      { label: "Postfix", text: "b = pop; a = pop; push (a t b). 5 3 + 8 2 − * = 48.", conceptId: "daa-s-apps" },
      { label: "Infix → postfix", text: "A + B * C → A B C * +.", conceptId: "daa-s-apps" },
      { label: "Next smaller", text: "[4, 8, 5, 2, 25] → [2, 5, 2, −1, −1], O(n).", conceptId: "daa-s-nse" },
      { label: "Max stack", text: "maxStack top is the max; push if x ≥ top, pop if x == top.", conceptId: "daa-s-two" },
    ],
    quickCheck: [
      qc("dstacks-qc1", "Which data structure is used to check balanced brackets?", ["Queue", "Stack", "Heap", "BST"], 1, "Every closing bracket must match the most recent unmatched opening bracket, and that is exactly the top of a stack."),
      qc("dstacks-qc2", "Evaluating the postfix expression 4 2 − gives:", ["−2", "2", "8", "6"], 1, "Push 4, push 2; at − pop b = 2, then a = 4, and push a − b = 4 − 2 = 2. The first value popped is the right operand."),
      qc("dstacks-qc3", "In a queue implemented with two stacks, elements are moved from s1 to s2 when:", ["s1 is empty", "s2 is empty during dequeue", "Every enqueue", "Never"], 1, "Moving s1 into s2 reverses the order, so the oldest element comes to the top of s2. This is only needed when s2 has nothing left to dequeue."),
    ],
  },
];

checkTopics(dstacksTopics, dstacksQuestions);
