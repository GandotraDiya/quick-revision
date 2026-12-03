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
        summary: "A stack adds and removes at the same end, the top: last in, first out. A queue adds at the rear and removes from the front: first in, first out.",
        demo: "daa-s-lifo",
        definition: {
          term: "Stack and queue",
          text: "Stack: LIFO (last in, first out); insertion (push) and deletion (pop) happen at the same end, the top. Queue: FIFO (first in, first out); insertion (enqueue) at the rear, deletion (dequeue) at the front.",
        },
        memory: [
          "Complexity: push, pop, enqueue and dequeue are each O(1).",
          "Stack = LIFO: push and pop at the top.",
          "Queue = FIFO: enqueue at the rear, dequeue at the front.",
          "Undo in an editor uses a stack; a print queue uses a queue.",
        ],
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
        summary: "An array stack keeps top as the index of the last element, −1 when empty. Push on a full stack (top == MAX − 1) is overflow; pop on an empty stack (top == −1) is underflow.",
        demo: "daa-s-array",
        definition: {
          term: "Overflow and underflow",
          text: "Overflow: trying to push onto a full stack (array stack with top == MAX − 1). Underflow: trying to pop from an empty stack (top == −1).",
          syntax: "full: top == MAX-1    empty: top == -1",
        },
        memory: [
          "Complexity: push, pop and peek are each O(1).",
          "top starts at −1; push does top = top + 1 then s[top] = x.",
          "MAX = 2, push 1, push 2, push 3 → overflow on the third push.",
          "MAX = 3: push 5, push 8, pop, push 3, push 9 → [5, 3, 9], top = 2, peek returns 9.",
        ],
        syntax: 'push(x): if top == MAX-1: print "Overflow"; return\n         top = top + 1; s[top] = x\npop():   if top == -1: print "Underflow"; return\n         x = s[top]; top = top - 1; return x\npeek():  if top == -1: print "Stack empty"; return\n         return s[top]',
        syntaxLabel: PSEUDO,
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
        summary: "A linked-list stack pushes and pops at the head, so top is the head. A linked-list queue enqueues at rear and dequeues at front. All operations are O(1) and there is no fixed size limit.",
        demo: "daa-s-linked",
        definition: {
          term: "Linked-list stack and queue",
          text: "In a linked-list stack the top of the stack is the head of the list, so push and pop work at the head in O(1), and there is no fixed size limit. In a linked-list queue, insert at the rear and delete from the front so both operations are O(1); when the last node is removed, rear must also become NULL.",
        },
        memory: [
          "Complexity: each operation O(1).",
          "Stack: newNode.next = top; top = newNode. Pop: top = top.next.",
          "push 10, push 20, pop, push 30 → 30 → 10; peek returns 30.",
          "Queue: enqueue 5, 7 → front 5, rear 7; dequeue → 5; dequeue → 7 and now front = rear = NULL.",
          "When the last node leaves a queue, set rear = NULL too.",
        ],
        syntax: 'push(x): newNode.data = x; newNode.next = top; top = newNode\npop():   if top == NULL: print "Underflow"; return\n         x = top.data; top = top.next; return x\npeek():  if top == NULL: print "Stack empty"; return\n         return top.data',
        syntaxLabel: PSEUDO,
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
        summary: "An array queue whose indexes wrap with % N. front, rear and count track it: full when count == N, empty when count == 0, so no slot is wasted.",
        demo: "daa-s-circular",
        definition: {
          term: "Circular queue",
          text: "Keep front, rear and count. The queue is full when count == N and empty when count == 0, so no slot is wasted and no special −1 value is needed. Indexes wrap with % N.",
          syntax: "rear = (rear + 1) % N",
        },
        memory: [
          "Complexity: each operation O(1).",
          "Start: front = 0; rear = −1; count = 0.",
          "Size 5, rear = 4 → next index (4 + 1) % 5 = 0: the queue wraps to the start.",
          "N = 3: enqueue 1, 2, 3; dequeue → 1 (front = 1); enqueue 4 → rear = (2 + 1) % 3 = 0, so 4 reuses slot 0.",
        ],
        syntax: 'initially: front = 0; rear = -1; count = 0\nenqueue(x): if count == N: print "Overflow"; return\n            rear = (rear + 1) % N; q[rear] = x; count = count + 1\ndequeue():  if count == 0: print "Underflow"; return\n            x = q[front]; front = (front + 1) % N; count = count - 1\n            return x',
        syntaxLabel: PSEUDO,
        questionIds: ["dstacks-q4", "dstacks-q8"],
        searchTerms: ["circular queue", "wrap", "% N", "modulo", "front", "rear", "count"],
      },
      {
        id: "daa-s-apps",
        title: "Applications: balanced brackets, postfix evaluation, infix to postfix",
        summary: "A stack remembers the most recent unmatched item. It checks balanced brackets, evaluates postfix (pop b then a, push a op b), and converts infix to postfix by holding operators until they can be output.",
        demo: "daa-s-apps",
        definition: {
          term: "Stack applications",
          text: "Checking balanced brackets; evaluating postfix expressions and converting infix to postfix; function calls and recursion (the call stack); undo/back operations, e.g. the browser back button.",
        },
        memory: [
          "Complexity: each algorithm is O(n).",
          "Brackets: a closing bracket must match the top. “{[()]}” balanced; “([)]” and “((” not balanced.",
          "Postfix: the first value popped is the right operand. 5 3 + 8 2 − * = 48; 6 2 / 3 + = 6.",
          "Infix to postfix: operands go straight out; an operator first pops operators of greater or equal precedence. A + B * C → A B C * +.",
        ],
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
        summary: "Scan left to right with a stack of indexes still waiting for an answer. A smaller value pops every larger index on top and becomes their answer; indexes left at the end get −1.",
        demo: "daa-s-nse",
        definition: {
          term: "Next smaller element",
          text: "Keep a stack of indexes whose next smaller element is not yet known. When a smaller element arrives, it is the answer for every larger index on top of the stack.",
        },
        memory: [
          "Complexity: O(n): each index is pushed and popped at most once.",
          "a = [4, 8, 5, 2, 25] → result = [2, 5, 2, −1, −1].",
          "The stack holds indexes, not values.",
          "Indexes still on the stack at the end keep −1.",
        ],
        syntax: "result[i] = -1 for all i; stack = empty\nfor i = 0 to n-1:\n    while stack not empty and a[stack.top] > a[i]:\n        result[stack.pop()] = a[i]\n    push i\nreturn result",
        syntaxLabel: PSEUDO,
        questionIds: ["dstacks-q10"],
        searchTerms: ["next smaller element", "monotonic stack", "stack of indexes", "result -1"],
      },
      {
        id: "daa-s-two",
        title: "Stack using two queues, and max stack",
        summary: "A stack from two queues keeps the newest element at the front of q1, so push costs O(n) and pop O(1). A max stack keeps a second stack whose top is always the current maximum, so getMax is O(1).",
        demo: "daa-s-two",
        definition: {
          term: "Max stack",
          text: "A second stack keeps the current maximum on its top. It is pushed only when a value is ≥ the current max and popped when that value leaves the main stack.",
          syntax: "getMax(): return maxStack.top",
        },
        memory: [
          "Complexity: max stack, all operations O(1). Two queues: push O(n), pop O(1).",
          "push 3, 7, 5 → main [3, 7, 5], maxStack [3, 7]; getMax = 7; pop 5 → max still 7; pop 7 → maxStack [3], getMax = 3.",
          "Two queues: push 1 → q1 = [1]; push 2 → q2 = [2, 1] → swap → q1 = [2, 1]; pop → 2.",
        ],
        syntax: "push(x): push x onto main\n         if maxStack empty or x >= maxStack.top: push x onto maxStack\npop():   x = main.pop()\n         if x == maxStack.top: maxStack.pop()\n         return x\ngetMax(): return maxStack.top",
        syntaxLabel: PSEUDO,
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
