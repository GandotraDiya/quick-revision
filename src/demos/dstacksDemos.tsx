import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { AlgoDemo, DzArray, DzList, DzModes, DzOps, DzResult, DzRing, DzStack, listCheck, numCheck, opsCheck, show, toNums, toOps, type Frame, type LNode, type LTag, type Op, type Tone } from "./daaKit";

/* ----------------------------------------------------------------- shared bits */

type Msg = { ok: boolean; text: string };

/** Example buttons that set several inputs at once (for example the operations and MAX). */
function Presets<T>({ label, items, onPick }: { label: string; items: { label: string; value: T }[]; onPick: (value: T) => void }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="dz-btns">
        {items.map((item) => (
          <button key={item.label} type="button" className="dz-btn" onClick={() => onPick(item.value)}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Trail({ label, values, tone }: { label: string; values: (number | string)[]; tone: "look" | "alt" | "ok" | "main" }) {
  return (
    <p className="dz-trail">
      <b>{label}</b>
      {values.length ? values.map((value, i) => <span key={`${i}-${value}`} className={`dz-chip is-${tone}`}>{value}</span>) : <span className="dz-note-line">nothing yet</span>}
    </p>
  );
}

/* ================================================================= 1. Stack vs queue side by side */

const SQ_CAP = 4;
const SQ_CODE = "push(x):    top = top + 1; s[top] = x\npop():      x = s[top]; top = top - 1; return x\nenqueue(x): rear = (rear + 1) % N; q[rear] = x; count = count + 1\ndequeue():  x = q[front]; front = (front + 1) % N; count = count - 1";
type SQ = { stack: number[]; queue: number[]; outS: number[]; outQ: number[]; flash: boolean; added: boolean; msg?: Msg };

function sqFrames(ops: Op[]): Frame<SQ>[] {
  const stack: number[] = [];
  const queue: number[] = [];
  const outS: number[] = [];
  const outQ: number[] = [];
  const vars = (): [string, string | number][] => [
    ["top", stack.length - 1],
    ["front", queue.length ? queue[0] : "–"],
    ["rear", queue.length ? queue[queue.length - 1] : "–"],
    ["popped", outS.length ? outS[outS.length - 1] : "–"],
    ["dequeued", outQ.length ? outQ[outQ.length - 1] : "–"],
  ];
  const snap = (flash: boolean, added: boolean, msg?: Msg): SQ => ({ stack: [...stack], queue: [...queue], outS: [...outS], outQ: [...outQ], flash, added, msg });
  const frames: Frame<SQ>[] = [{ line: -1, caption: `Both are empty and can hold ${SQ_CAP} items. Each number goes into both; "out" removes one from each.`, why: "The two structures get exactly the same inputs. The only difference is which end they remove from, so any difference in the output comes from that one rule.", vars: vars(), state: snap(false, false) }];
  for (const op of ops) {
    if (op.kind === "add") {
      if (stack.length === SQ_CAP) {
        frames.push({ line: [0, 2], caption: `push ${op.value}: both are full (${SQ_CAP} items), so this is overflow. Nothing is added.`, why: `A fixed-size array has only ${SQ_CAP} places. Writing a ${SQ_CAP + 1}th item would go past the end of the array, so the operation must be refused, not done.`, vars: vars(), state: snap(true, false, { ok: false, text: "Overflow: the stack and the queue are full" }) });
        continue;
      }
      stack.push(op.value);
      queue.push(op.value);
      frames.push({
        line: [0, 2],
        caption: `push ${op.value} goes on the top of the stack; enqueue ${op.value} joins the rear of the queue.`,
        why: stack.length > 1 ? `In the stack, ${op.value} now sits above everything older, so it will be the first to leave. In the queue, ${op.value} stands behind everything older, so it will be the last to leave.` : "With one item, both structures look the same. The difference appears only once there are two or more items.",
        vars: vars(),
        state: snap(false, true),
      });
    } else {
      if (stack.length === 0) {
        frames.push({ line: [1, 3], caption: "out: both are empty, so this is underflow. Nothing comes out.", why: "There is no item to return. Reading s[top] or q[front] now would read garbage, so the operation reports underflow instead.", vars: vars(), state: snap(true, false, { ok: false, text: "Underflow: nothing to remove" }) });
        continue;
      }
      const s = stack.pop() as number;
      const q = queue.shift() as number;
      outS.push(s);
      outQ.push(q);
      frames.push({
        line: [1, 3],
        caption: `pop gives ${s} (the last in); dequeue gives ${q} (the first in).`,
        why: s === q ? `Only one item was left, so the newest and the oldest are the same item, ${s}.` : `The stack adds and removes at one end, so the newest item (${s}) blocks the older ones. The queue adds at one end and removes at the other, so the oldest item (${q}) leaves first.`,
        vars: vars(),
        state: snap(false, false),
      });
    }
  }
  if (outS.length) {
    const last = frames[frames.length - 1];
    frames.push({ line: -1, caption: `Done. The stack gave out ${outS.join(", ")} (LIFO); the queue gave out ${outQ.join(", ")} (FIFO).`, why: "A stack reverses the order of arrival; a queue keeps it. Choose a stack when the most recent item must be handled first (undo, matching brackets, function calls) and a queue when items must be served in arrival order (printing, scheduling).", vars: vars(), state: { ...last.state, flash: false, added: false, msg: { ok: true, text: `Stack: ${outS.join(", ")} · Queue: ${outQ.join(", ")}` } } });
  }
  return frames;
}

const SQ_DEFAULT = "1, 2, 3, out, out";

export function StackQueueDemo() {
  const [text, setText] = useState(SQ_DEFAULT);
  const frames = useMemo(() => sqFrames(toOps(text)), [text]);
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-lifo"
      title="Stack and queue side by side: LIFO vs FIFO"
      caption="The same numbers go into a stack (on the left, top at the top) and a queue (on the right, front to rear). On each “out”, the stack gives back the newest item and the queue gives back the oldest. Which end you remove from decides the order, and the order decides which problems each one suits."
      idea={{
        idea: "Both structures only allow adding and removing at the ends, never in the middle. A stack uses one end for both, so the newest item is always on top. A queue adds at the rear and removes at the front, so the oldest item is always next.",
        correct: "In a stack, a new item is placed above all older ones, so nothing older can leave before it: last in, first out. In a queue, a new item joins behind all older ones, so it cannot leave before them: first in, first out.",
        cost: "Each operation touches only one end and moves one pointer (top, front or rear), so it is O(1) no matter how many items are stored. Space is O(n) for n items.",
      }}
      code={SQ_CODE}
      codeLabel="Pseudocode (from Q5 and Q8)"
      frames={frames}
      runKey={text}
      isDefault={text === SQ_DEFAULT}
      headline={`Operations: ${text}`}
      render={(f) => {
        const s = f.state;
        const qVals: (number | null)[] = [...s.queue, ...Array(Math.max(0, SQ_CAP - s.queue.length)).fill(null)];
        return (
          <>
            <div className="dz-two">
              <DzStack
                title={`Stack (MAX = ${SQ_CAP})`}
                label={`Stack ${show(s.stack)}`}
                proof="stack"
                slots={SQ_CAP}
                flash={s.flash}
                items={s.stack.map((value, i) => ({ text: String(value), tone: (s.added && i === s.stack.length - 1 ? "look" : undefined) as Tone | undefined }))}
              />
              <div className={`dz-qbox${s.flash ? " is-flash" : ""}`} data-proof="queue">
                <p className="dz-label">{`Queue (size ${SQ_CAP})`}</p>
                <DzArray
                  label={`Queue ${show(s.queue)}`}
                  values={qVals}
                  tones={qVals.map((value, i): Tone | undefined => (value == null ? "faint" : s.added && i === s.queue.length - 1 ? "alt" : undefined))}
                  pointers={s.queue.length ? [{ at: 0, label: "front", tone: "look" }, { at: s.queue.length - 1, label: "rear", tone: "alt", below: true }] : []}
                />
              </div>
            </div>
            <div className="dz-box" data-proof="out">
              <Trail label="pop" values={s.outS} tone="look" />
              <Trail label="deq" values={s.outQ} tone="alt" />
            </div>
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <TryOwn
          label='Operations: numbers to add, "out" to remove (up to 12)'
          value={text}
          onValue={setText}
          check={opsCheck({ removeWords: ["out", "pop", "remove"], sample: SQ_DEFAULT })}
          examples={[{ value: SQ_DEFAULT }, { value: "1, 2, 3, 4, 5", label: "overflow" }, { value: "out", label: "underflow" }]}
        />
      }
      predict={{ question: "Add 1, 2, 3, then take one out. What does the stack give, and what does the queue give?", options: ["Stack 3, queue 1", "Stack 1, queue 3", "Both 3"], answer: 0, explain: "The stack is LIFO (last in = 3); the queue is FIFO (first in = 1)." }}
      challenges={[
        { kind: "choice", prompt: "After 1, 2, 3, out, out, what did the stack give out?", context: "The same items go into a stack and into a queue: 1, 2, 3, then \"out\" twice (each \"out\" takes one item out).", options: ["3, 2", "1, 2", "2, 3"], answer: 0, explain: "LIFO: pop takes the top each time, 3 then 2.", hint: "Read the pop row.", proof: '[data-proof="out"]' },
        { kind: "choice", prompt: "After 1, 2, 3, out, out, what did the queue give out?", context: "The same items go into a stack and into a queue: 1, 2, 3, then \"out\" twice (each \"out\" takes one item out).", options: ["1, 2", "3, 2", "2, 1"], answer: 0, explain: "FIFO: dequeue takes the front each time, 1 then 2.", hint: "Read the deq row.", proof: '[data-proof="out"]' },
        { kind: "choice", prompt: "Undo in an editor should use…", options: ["A stack", "A queue"], answer: 0, explain: "Undo reverses the most recent action first: last in, first out.", hint: "Which one gives back the newest item?", proof: '[data-proof="stack"]' },
        { kind: "choice", prompt: "Why does the stack give items out in reverse order?", options: ["It adds and removes at the same end, so newer items cover older ones", "It sorts the items", "It removes from the end opposite to where it adds"], answer: 0, explain: "With one end for both, the item on top is always the newest, so items leave in the reverse of their arrival order.", hint: "Read the Key idea panel.", proof: '[data-proof="idea"]' },
      ]}
    />
  );
}

/* ================================================================= 2. Array stack: overflow and underflow */

const AS_CODE = 'push(x): if top == MAX-1: print "Overflow"; return\n         top = top + 1; s[top] = x\npop():   if top == -1: print "Underflow"; return\n         x = s[top]; top = top - 1; return x\npeek():  if top == -1: print "Stack empty"; return\n         return s[top]';
type AS = { s: number[]; flash: boolean; hot: number | null; msg?: Msg };

function arrayStackFrames(ops: Op[], max: number): Frame<AS>[] {
  const s: number[] = [];
  let x: number | string = "–";
  let returned: number | string = "–";
  const vars = (): [string, string | number][] => [["MAX", max], ["top", s.length - 1], ["x", x], ["returned", returned]];
  const snap = (flash: boolean, hot: number | null, msg?: Msg): AS => ({ s: [...s], flash, hot, msg });
  const frames: Frame<AS>[] = [{ line: -1, caption: `top = −1: the stack is empty. MAX = ${max}, so the indexes are 0 to ${max - 1}.`, why: "top always holds the index of the last filled place, so the number of items is top + 1. With no items, top + 1 = 0 gives top = −1. This one rule makes both checks simple: empty is top == −1, full is top == MAX − 1.", vars: vars(), state: snap(false, null) }];
  for (const op of ops) {
    const top = s.length - 1;
    if (op.kind === "add") {
      x = op.value;
      if (top === max - 1) {
        frames.push({ line: 0, caption: `push ${op.value}: top == MAX − 1 (${top} == ${max - 1}), so print "Overflow". ${op.value} is not added.`, why: `The check comes before top moves. If we did top = ${top + 1} first, s[${top + 1}] would be outside the array (the last index is ${max - 1}) and would overwrite other memory.`, vars: vars(), state: snap(true, null, { ok: false, text: `Overflow on push ${op.value}` }) });
        continue;
      }
      s.push(op.value);
      frames.push({
        line: [0, 1],
        caption: `push ${op.value}: top = ${top + 1}; s[${top + 1}] = ${op.value} → ${show(s)}.${top + 1 === max - 1 ? " top = MAX − 1: the stack is now full." : ""}`,
        why: `top is raised first, then the value is written, because top pointed at the old last item (${top === -1 ? "none" : `s[${top}]`}) and the next free place is one above it. Only one index changes, so push is O(1).`,
        vars: vars(),
        state: snap(false, top + 1),
      });
    } else if (op.kind === "remove") {
      if (top === -1) {
        frames.push({ line: 2, caption: 'pop: top == −1, so print "Underflow". There is nothing to pop.', why: "s[−1] does not exist. Without this check, pop would read outside the array and return a wrong value.", vars: vars(), state: snap(true, null, { ok: false, text: "Underflow on pop" }) });
        continue;
      }
      x = s[top];
      returned = x;
      s.pop();
      frames.push({
        line: [2, 3],
        caption: `pop: x = s[${top}] = ${x}; top = ${top - 1}; return ${x} → ${show(s)}.`,
        why: `Here the order is the reverse of push: read first, then lower top. The value ${x} is not erased; once top = ${top - 1}, place ${top} simply counts as free and the next push will overwrite it.`,
        vars: vars(),
        state: snap(false, null),
      });
    } else {
      if (top === -1) {
        frames.push({ line: 4, caption: 'peek: top == −1, so print "Stack empty".', why: "peek needs the same empty check as pop, because it also reads s[top].", vars: vars(), state: snap(true, null, { ok: false, text: "Stack empty" }) });
        continue;
      }
      returned = s[top];
      frames.push({ line: [4, 5], caption: `peek: return s[${top}] = ${s[top]}. The stack does not change.`, why: "peek only reads; top does not move. Use it when you need to look at the newest item without removing it.", vars: vars(), state: snap(false, top) });
    }
  }
  const last = frames[frames.length - 1].state;
  if (!last.msg) {
    const top = s.length - 1;
    frames.push({ line: -1, caption: `Final stack ${show(s)}, top = ${top}${top === max - 1 ? " = MAX − 1, so it is full" : ""}.`, why: `${top + 1} item${top + 1 === 1 ? "" : "s"} = top + 1. Every operation changed top by at most one and never moved other elements, which is why each one costs O(1).`, vars: vars(), state: { ...last, flash: false, msg: { ok: true, text: `${show(s)}, top = ${top}${returned !== "–" ? ` · last returned ${returned}` : ""}` } } });
  }
  return frames;
}

const AS_DEFAULT = { ops: "5, 8, pop, 3, 9, peek", max: 3 };

export function ArrayStackDemo() {
  const [ops, setOps] = useState(AS_DEFAULT.ops);
  const [max, setMax] = useState(AS_DEFAULT.max);
  const frames = useMemo(() => arrayStackFrames(toOps(ops), max), [ops, max]);
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-array"
      title="Array stack: top moves up and down"
      caption="The stack is an array s[0 … MAX−1]; dashed boxes are free places. push raises top, pop lowers it, and peek only reads s[top]. A push when top == MAX − 1 overflows and a pop when top == −1 underflows: the stack shakes red. The checks exist because the array has a fixed size and top must never point outside it."
      idea={{
        idea: "A stack only ever touches its newest item, so an array plus one index, top, is enough. Items below top never move; only top goes up or down by one.",
        correct: "top always means “index of the last item”, so s[0 … top] are exactly the stack’s items, oldest at s[0]. push keeps this true by raising top then writing; pop keeps it true by reading then lowering top. The overflow and underflow checks stop top from leaving the range −1 … MAX − 1.",
        cost: "Each operation does one comparison and changes one index, so push, pop and peek are O(1). The price is space: the array reserves MAX places even when few are used, and it cannot grow past MAX.",
      }}
      code={AS_CODE}
      codeLabel="Pseudocode (Q5)"
      frames={frames}
      runKey={`${ops}|${max}`}
      isDefault={ops === AS_DEFAULT.ops && max === AS_DEFAULT.max}
      headline={`MAX = ${max}: ${ops}`}
      render={(f) => {
        const s = f.state;
        return (
          <>
            <div className="dz-two">
              <DzStack
                title={`s[ ], MAX = ${max}`}
                label={`Stack ${show(s.s)}`}
                proof="stack"
                slots={max}
                freeText={(i) => `s[${i}]`}
                flash={s.flash}
                items={s.s.map((value, i) => ({ text: `s[${i}] = ${value}`, tone: (i === s.hot ? "look" : undefined) as Tone | undefined }))}
              />
              <div className="dz-box" data-proof="top">
                <p className="dz-label">top</p>
                <p className="dz-big">
                  <b>{s.s.length - 1}</b>
                </p>
                <p className="dz-note-line">{s.s.length === 0 ? "top == −1: empty" : s.s.length === max ? "top == MAX − 1: full" : `${max - s.s.length} free place${max - s.s.length === 1 ? "" : "s"}`}</p>
              </div>
            </div>
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <Presets
            label="Examples"
            items={[
              { label: "Q5: MAX 3", value: AS_DEFAULT },
              { label: "Q2: overflow, MAX 2", value: { ops: "1, 2, 3", max: 2 } },
              { label: "Underflow", value: { ops: "pop", max: 3 } },
            ]}
            onPick={(value) => {
              setOps(value.ops);
              setMax(value.max);
            }}
          />
          <TryOwn label='Operations: numbers to push, "pop", "peek" (up to 12)' value={ops} onValue={setOps} check={opsCheck({ removeWords: ["pop"], peekWord: "peek", sample: AS_DEFAULT.ops })} />
          <TryOwn label="MAX (1 to 6)" value={String(max)} onValue={(t) => setMax(Number(t))} check={numCheck(1, 6, "MAX")} maxLength={1} inputMode="numeric" />
        </>
      }
      predict={{ question: "MAX = 3: push 5, push 8, pop, push 3, push 9. Is the stack full at the end?", context: "An array stack has MAX places, at indexes 0 to MAX − 1. top is the index of the item on top.", options: ["Yes, top = 2 = MAX − 1", "No, top = 1", "It overflowed"], answer: 0, explain: "The stack is [5, 3, 9]: three items in three places, top = 2." }}
      challenges={[
        { kind: "choice", prompt: "After push 5, push 8, pop, push 3, push 9 (MAX = 3), the stack is…", options: ["[5, 3, 9]", "[5, 8, 3]", "[8, 3, 9]"], answer: 0, explain: "pop removed 8, then 3 and 9 were pushed.", hint: "Play the Q5 example to the end.", proof: '[data-proof="stack"]' },
        { kind: "choice", prompt: "MAX = 2: push 1, push 2, push 3. When does overflow happen?", options: ["On the third push", "On the second push", "Never"], answer: 0, explain: "After two pushes top = 1 = MAX − 1, so the third push overflows.", hint: "Pick the Q2 example.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "What is top for an empty array stack?", context: "In an array stack, top is the index of the item on top.", options: ["−1", "0", "MAX"], answer: 0, explain: "top is the index of the last element, so an empty stack has top = −1.", hint: "Look at the first step.", proof: '[data-proof="top"]' },
        { kind: "choice", prompt: "Why must push check top == MAX − 1 before doing top = top + 1?", context: "An array stack stores its items in s[0] to s[MAX − 1]. push(x) does top = top + 1, then s[top] = x.", options: ["Otherwise s[top] would be written outside the array", "To keep the items sorted", "Because pop needs it"], answer: 0, explain: "The last valid index is MAX − 1. Raising top past it would write to a place the array does not have.", hint: "Read the Why line on an overflow step.", proof: '[data-proof="idea"]' },
      ]}
    />
  );
}

/* ================================================================= 3. Linked-list stack and queue */

type LMode = "stack" | "queue";
const LS_CODE = 'push(x): newNode.data = x; newNode.next = top; top = newNode\npop():   if top == NULL: print "Underflow"; return\n         x = top.data; top = top.next; return x\npeek():  if top == NULL: print "Stack empty"; return\n         return top.data';
const LQ_CODE = 'enqueue(x): newNode.data = x; newNode.next = NULL\n            if rear == NULL: front = rear = newNode\n            else: rear.next = newNode; rear = newNode\ndequeue():  if front == NULL: print "Underflow"; return\n            x = front.data; front = front.next\n            if front == NULL: rear = NULL\n            return x';
const L_DEFAULT: Record<LMode, string> = { stack: "10, 20, pop, 30, peek", queue: "5, 7, dequeue, dequeue" };
type LQ = { nodes: LNode[]; tags: LTag[]; msg?: Msg };

function linkedFrames(mode: LMode, ops: Op[]): Frame<LQ>[] {
  let id = 0;
  let list: { id: number; val: number }[] = []; // stack: top first; queue: front first
  let x: number | string = "–";
  const frames: Frame<LQ>[] = [];
  const nodes = (extra?: { enter?: number; leave?: number }): LNode[] => list.map((node) => ({ ...node, tone: node.id === extra?.enter ? ("ok" as Tone) : node.id === extra?.leave ? ("bad" as Tone) : undefined, enter: node.id === extra?.enter, leave: node.id === extra?.leave }));
  const ends = (l: { id: number }[]) => (mode === "stack" ? { top: l[0]?.id } : { front: l[0]?.id, rear: l[l.length - 1]?.id });
  const tags = (l: { id: number }[]): LTag[] => {
    const e = ends(l);
    if (mode === "stack") return e.top != null ? [{ id: e.top, label: "top", tone: "main" }] : [];
    return [...(e.front != null ? [{ id: e.front, label: "front", tone: "look" as const }] : []), ...(e.rear != null ? [{ id: e.rear, label: "rear", tone: "alt" as const }] : [])];
  };
  const v = (node?: { val: number }) => (node ? node.val : "NULL");
  const vars = (): [string, string | number][] => (mode === "stack" ? [["top", v(list[0])], ["x", x], ["size", list.length]] : [["front", v(list[0])], ["rear", v(list[list.length - 1])], ["x", x], ["size", list.length]]);
  frames.push({
    line: -1,
    caption: mode === "stack" ? "top = NULL: the stack is empty. There is no size limit." : "front = rear = NULL: the queue is empty.",
    why: mode === "stack" ? "A new node is created for every push, so there is no array to fill up. The only error left is underflow: popping when top is NULL." : "The queue keeps two pointers because it works at two ends: front is where items leave, rear is where they join. Without rear, every enqueue would have to walk the whole list to find the end.",
    vars: vars(),
    state: { nodes: [], tags: [] },
  });
  for (const op of ops) {
    if (op.kind === "add") {
      const node = { id: id++, val: op.value };
      const wasEmpty = list.length === 0;
      list = mode === "stack" ? [node, ...list] : [...list, node];
      x = op.value;
      const caption =
        mode === "stack"
          ? `push ${op.value}: newNode.next = top (${wasEmpty ? "NULL" : list[1].val}); top = newNode → ${list.map((n) => n.val).join(" → ")}.`
          : wasEmpty
            ? `enqueue ${op.value}: rear == NULL, so front = rear = newNode.`
            : `enqueue ${op.value}: rear.next = newNode (${list[list.length - 2].val} → ${op.value}); rear = newNode.`;
      const why =
        mode === "stack"
          ? `newNode.next is set before top changes. If top moved first, the link to the old top (${wasEmpty ? "NULL" : list[1].val}) would be lost and the rest of the stack with it. Adding at the head needs no walk, so push is O(1).`
          : wasEmpty
            ? `The queue was empty, so ${op.value} is both the first item to leave and the last item to join. Both pointers must point at it.`
            : `We add at the rear because rear points straight at the last node, so no walk is needed: O(1). Adding at the front would also be O(1), but then the newest item would leave first, which is a stack, not a queue.`;
      frames.push({ line: mode === "stack" ? 0 : wasEmpty ? [0, 1] : [0, 2], caption, why, vars: vars(), state: { nodes: nodes({ enter: node.id }), tags: tags(list) } });
    } else if (op.kind === "remove") {
      if (list.length === 0) {
        frames.push({ line: mode === "stack" ? 1 : 3, caption: `${mode === "stack" ? "pop: top" : "dequeue: front"} == NULL, so print "Underflow".`, why: `There is no node to read. Following ${mode === "stack" ? "top" : "front"}.data on NULL would crash the program, so this check must come first.`, vars: vars(), state: { nodes: [], tags: [], msg: { ok: false, text: "Underflow" } } });
        continue;
      }
      const gone = list[0];
      const rest = list.slice(1);
      x = gone.val;
      const shown = nodes({ leave: gone.id });
      list = rest;
      if (mode === "stack") {
        frames.push({ line: [1, 2], caption: `pop: x = top.data = ${gone.val}; top = top.next (${v(rest[0])}); return ${gone.val}.`, why: `The data is saved in x before top moves, because after top = top.next the old node is no longer reachable. The head is always the newest node, so removing it gives LIFO in O(1).`, vars: vars(), state: { nodes: shown, tags: tags(rest) } });
      } else {
        const empty = rest.length === 0;
        frames.push({
          line: empty ? [3, 4, 5, 6] : [3, 4, 6],
          caption: `dequeue: x = front.data = ${gone.val}; front = front.next (${v(rest[0])}).${empty ? " front == NULL, so rear = NULL too: front = rear = NULL." : ""} Return ${gone.val}.`,
          why: empty
            ? `rear still pointed at the node that just left. If we did not reset it, the next enqueue would do rear.next = newNode on a removed node, and front would stay NULL, so the new item would be lost.`
            : `We remove at the front because front is the oldest node (FIFO), and front.next gives the next oldest in O(1). Removing at the rear would need a walk to find the node before rear, which is O(n) in a singly linked list.`,
          vars: vars(),
          state: { nodes: shown, tags: tags(rest) },
        });
      }
    } else {
      if (list.length === 0) {
        frames.push({ line: 3, caption: 'peek: top == NULL, so print "Stack empty".', why: "peek reads top.data, so it needs the same NULL check as pop.", vars: vars(), state: { nodes: [], tags: [], msg: { ok: false, text: "Stack empty" } } });
        continue;
      }
      x = list[0].val;
      frames.push({ line: [3, 4], caption: `peek: return top.data = ${list[0].val}. Nothing changes.`, why: "peek only reads the head; no link changes, so the stack is left exactly as it was.", vars: vars(), state: { nodes: list.map((n, i) => ({ ...n, tone: i === 0 ? ("look" as Tone) : undefined })), tags: tags(list), msg: { ok: true, text: `peek returns ${list[0].val}` } } });
    }
  }
  const lastMsg = frames[frames.length - 1].state.msg;
  if (!lastMsg || lastMsg.ok) {
    const text = list.length ? list.map((n) => n.val).join(" → ") : mode === "stack" ? "empty (top = NULL)" : "empty (front = rear = NULL)";
    frames.push({
      line: -1,
      caption: `Done: ${mode === "stack" ? "top" : "front"} → ${text}.`,
      why: mode === "stack" ? "Every operation changed only the head and one link, so each was O(1). The list grows one node at a time, so it is never full; the cost is one extra pointer (next) per item." : "Every operation changed only one end and at most two pointers, so each was O(1). The list grows one node at a time, so it is never full; the cost is one extra pointer (next) per item.",
      vars: vars(),
      state: { nodes: nodes(), tags: tags(list), msg: lastMsg ?? { ok: true, text } },
    });
  }
  return frames;
}

export function LinkedStackQueueDemo() {
  const [mode, setMode] = useState<LMode>("stack");
  const [text, setText] = useState(L_DEFAULT.stack);
  const frames = useMemo(() => linkedFrames(mode, toOps(text)), [mode, text]);
  const choose = (m: LMode) => {
    setMode(m);
    setText(L_DEFAULT[m]);
  };
  const removeWord = mode === "stack" ? "pop" : "dequeue";
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-linked"
      title="Linked-list stack and queue: work at the ends of the list"
      caption="Stack: new nodes drop in at the head, which is top, and pop takes the head. Queue: new nodes join at rear and leave from front; when the last node leaves, rear becomes NULL too. Each end is chosen so that no operation ever has to walk the list."
      idea={
        mode === "stack"
          ? {
              idea: "In a singly linked list the head is the only place you can add or remove a node without walking the list. A stack only needs one end, so make the head the top.",
              correct: "Each push puts the new node in front of the old head, so the list always runs newest → oldest. pop removes the head, which is therefore always the newest item: LIFO.",
              cost: "push and pop change one or two pointers, so both are O(1). Nodes are made only when needed, so there is no overflow from a fixed MAX; the cost is an extra next pointer in every node.",
            }
          : {
              idea: "A queue needs two ends, so keep two pointers. Join at rear (we can reach the last node directly) and leave from front (the head, which is easy to remove).",
              correct: "New nodes are always linked after rear, so the list always runs oldest → newest from front to rear. dequeue removes front, which is therefore the oldest item: FIFO. When the last node leaves, rear is set to NULL too so both pointers agree that the queue is empty.",
              cost: "enqueue and dequeue each change at most two pointers, so both are O(1). Deleting from the rear instead would need the node before rear, an O(n) walk, which is why the queue leaves from the front.",
            }
      }
      code={mode === "stack" ? LS_CODE : LQ_CODE}
      codeLabel={mode === "stack" ? "Pseudocode (Q9)" : "Pseudocode (Q11)"}
      frames={frames}
      runKey={`${mode}|${text}`}
      isDefault={text === L_DEFAULT[mode]}
      headline={`${mode === "stack" ? "Stack" : "Queue"}: ${text}`}
      render={(f) => {
        const s = f.state;
        return (
          <>
            <DzList name={mode === "stack" ? "stack (top first)" : "queue (front to rear)"} proof="list" label={s.nodes.length ? s.nodes.map((n) => n.val).join(" → ") : "empty"} nodes={s.nodes} next={Object.fromEntries(s.nodes.map((n, i) => [n.id, i < s.nodes.length - 1 ? s.nodes[i + 1].id : null]))} tags={s.tags} />
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Structure" value={mode} onChange={choose} options={[{ value: "stack", label: "Stack (Q9)" }, { value: "queue", label: "Queue (Q11)" }]} />
          <TryOwn
            label={`Operations: numbers to add, "${removeWord}"${mode === "stack" ? ', "peek"' : ""} (up to 12)`}
            value={text}
            onValue={setText}
            check={opsCheck({ removeWords: mode === "stack" ? ["pop"] : ["dequeue", "deq"], peekWord: mode === "stack" ? "peek" : undefined, sample: L_DEFAULT[mode] })}
            examples={[{ value: L_DEFAULT[mode] }, { value: removeWord, label: "underflow" }]}
          />
        </>
      }
      predict={{ question: "Stack: push 10, push 20, pop, push 30. What does peek return?", options: ["30", "20", "10"], answer: 0, explain: "pop removed 20; 30 is pushed on top of 10, so the list is 30 → 10." }}
      challenges={[
        { kind: "choice", prompt: "In a linked-list stack, where do push and pop work?", options: ["At the head (top)", "At the tail", "In the middle"], answer: 0, explain: "The top of the stack is the head of the list, so both are O(1).", hint: "Watch where new nodes drop in.", proof: '[data-proof="list"]' },
        { kind: "choice", prompt: "Queue: enqueue 5, 7; dequeue; dequeue. What are front and rear now?", context: "A linked-list queue keeps two pointers: front (the first node) and rear (the last node).", options: ["Both NULL", "front 7, rear NULL", "front NULL, rear 7"], answer: 0, explain: "When the last node is removed, rear must also become NULL.", hint: "Switch to Queue and play to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "In a linked-list queue, why do we delete at front and insert at rear, and not the other way round?", options: ["Deleting at rear would need the node before rear: an O(n) walk", "Inserting at front is not allowed in a list", "It makes no difference"], answer: 0, explain: "rear.next = newNode is O(1), and front = front.next is O(1). Removing the last node needs its predecessor, which a singly linked list can only find by walking.", hint: "Read the Cost line of the Key idea panel in Queue mode.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "Why has a linked-list stack no overflow from a fixed MAX?", options: ["Nodes are created as needed; there is no fixed size", "It uses a circular array", "It never stores more than one item"], answer: 0, explain: "There is no fixed size limit; only underflow (pop on empty) is checked.", hint: "Look at the push line: no MAX check.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}

/* ================================================================= 4. Circular queue */

const CQ_CODE = 'initially: front = 0; rear = -1; count = 0\nenqueue(x): if count == N: print "Overflow"; return\n            rear = (rear + 1) % N; q[rear] = x; count = count + 1\ndequeue():  if count == 0: print "Underflow"; return\n            x = q[front]; front = (front + 1) % N; count = count - 1\n            return x';
type CQ = { q: (number | null)[]; front: number; rear: number; count: number; hot: number | null; gone: number | null; wrap: number | null; flash: boolean; calc: string; msg?: Msg };

function circularFrames(ops: Op[], n: number): Frame<CQ>[] {
  const q: (number | null)[] = Array(n).fill(null);
  let front = 0;
  let rear = -1;
  let count = 0;
  let x: number | string = "–";
  const vars = (): [string, string | number][] => [["N", n], ["front", front], ["rear", rear], ["count", count], ["x", x]];
  const snap = (o: Partial<CQ>): CQ => ({ q: [...q], front, rear, count, hot: null, gone: null, wrap: null, flash: false, calc: "", ...o });
  const frames: Frame<CQ>[] = [{ line: 0, caption: `front = 0; rear = −1; count = 0. ${n} empty slots, numbered 0 to ${n - 1}.`, why: "rear starts one place before front, so the first enqueue moves rear to slot 0, the same slot as front. count is kept separately because front and rear alone cannot tell “empty” from “full”: in both cases rear is one slot behind front.", vars: vars(), state: snap({}) }];
  for (const op of ops) {
    if (op.kind === "add") {
      x = op.value;
      if (count === n) {
        frames.push({ line: 1, caption: `enqueue ${op.value}: count == N (${n}), so print "Overflow".`, why: `Every one of the ${n} slots holds an item that has not been dequeued yet. Moving rear on would land on front (slot ${front}) and overwrite the oldest item.`, vars: vars(), state: snap({ flash: true, msg: { ok: false, text: `Overflow on enqueue ${op.value}` } }) });
        continue;
      }
      const old = rear;
      rear = (rear + 1) % n;
      q[rear] = op.value;
      count++;
      const wrapped = old === n - 1;
      // items sit in front..rear when rear has not wrapped behind front, so slots 0..front-1 are free
      const freeAtStart = rear >= front ? front : 0;
      frames.push({
        line: [1, 2],
        caption: `enqueue ${op.value}: rear = (${old} + 1) % ${n} = ${rear}; q[${rear}] = ${op.value}; count = ${count}.${wrapped ? ` rear wraps from ${n - 1} back to 0.` : ""}`,
        why: wrapped
          ? `In a plain array queue, rear = ${n - 1} would mean “full” even though slot 0 was freed by a dequeue. % ${n} turns ${n} into 0, so the freed slot is reused. The overflow check already ran, so slot 0 is surely free.`
          : old === -1
            ? `(−1 + 1) % ${n} = 0, so the very first item goes into slot 0, where front is waiting.`
            : `% ${n} does nothing while rear + 1 < ${n}; it only matters at the end of the array, where it sends rear back to 0.${freeAtStart > 0 ? ` Slot${freeAtStart === 1 ? "" : "s"} before front ${freeAtStart === 1 ? "is" : "are"} already free for later reuse.` : ""}`,
        vars: vars(),
        state: snap({ hot: rear, wrap: wrapped ? rear : null, calc: `rear = (${old} + 1) % ${n} = ${rear}` }),
      });
    } else {
      if (count === 0) {
        frames.push({ line: 3, caption: 'dequeue: count == 0, so print "Underflow".', why: "count == 0 means no slot holds a waiting item. Reading q[front] now would return an old or empty value.", vars: vars(), state: snap({ flash: true, msg: { ok: false, text: "Underflow on dequeue" } }) });
        continue;
      }
      const old = front;
      x = q[front] as number;
      q[front] = null;
      front = (front + 1) % n;
      count--;
      const wrapped = old === n - 1;
      frames.push({
        line: [3, 4, 5],
        caption: `dequeue: x = q[${old}] = ${x}; front = (${old} + 1) % ${n} = ${front}; count = ${count}. Return ${x}.${wrapped ? ` front wraps from ${n - 1} back to 0.` : ""}`,
        why: wrapped
          ? `front follows rear round the ring with the same % ${n} rule, so the oldest item is always at front even after both have wrapped.`
          : `front points at the oldest item, so it leaves first (FIFO). No items are shifted left: front just moves on, and slot ${old} becomes free for a later enqueue to reuse. That is why dequeue is O(1).`,
        vars: vars(),
        state: snap({ gone: old, wrap: wrapped ? front : null, calc: `front = (${old} + 1) % ${n} = ${front}`, msg: { ok: true, text: `dequeue returns ${x}` } }),
      });
    }
  }
  return frames;
}

const CQ_DEFAULT = { ops: "1, 2, 3, dequeue, 4", n: 3 };

export function CircularQueueDemo() {
  const [ops, setOps] = useState(CQ_DEFAULT.ops);
  const [n, setN] = useState(CQ_DEFAULT.n);
  const frames = useMemo(() => circularFrames(toOps(ops), n), [ops, n]);
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-circular"
      title="Circular queue: front and rear go round a ring"
      caption="The N slots sit on a ring. rear moves one slot clockwise on every enqueue and front on every dequeue, both with % N, so after the last slot they wrap to slot 0 (ringed in amber). count says how full it is. The wrap is what lets slots freed by dequeue be used again."
      idea={{
        idea: "In a plain array queue, dequeue leaves empty slots at the start that rear can never reach, so the queue “fills up” while space is still free. Treat the array as a ring: after slot N − 1 comes slot 0, written as (i + 1) % N.",
        correct: "The items always sit in the slots from front going clockwise to rear, oldest at front. enqueue moves rear one step and dequeue moves front one step, so this stays true even after wrapping. count is the number of items, so count == N means full and count == 0 means empty, with no confusion between the two.",
        cost: "Each operation is one check, one % and one array access, so enqueue and dequeue are O(1). No element is ever shifted. All N slots can be used; the version without count must leave one slot empty to tell full from empty.",
      }}
      code={CQ_CODE}
      codeLabel="Pseudocode (Q8)"
      frames={frames}
      runKey={`${ops}|${n}`}
      isDefault={ops === CQ_DEFAULT.ops && n === CQ_DEFAULT.n}
      headline={`N = ${n}: ${ops}`}
      render={(f) => {
        const s = f.state;
        const tones = s.q.map((value, i): Tone | undefined => (i === s.hot ? "ok" : i === s.gone ? "faint" : value == null ? undefined : "main"));
        return (
          <>
            <DzRing
              values={s.q}
              front={s.front}
              rear={s.rear}
              tones={tones}
              wrap={s.wrap}
              flash={s.flash}
              label={`Circular queue, front ${s.front}, rear ${s.rear}, count ${s.count}`}
              center={
                <>
                  <b>count = {s.count}</b>
                  <span>N = {n}</span>
                  <span>{s.count === n ? "full" : s.count === 0 ? "empty" : ""}</span>
                </>
              }
            />
            {s.calc ? <p className="dz-note-line" data-proof="calc">{s.calc}{s.wrap != null ? " ↻ wrap" : ""}</p> : null}
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <Presets
            label="Examples"
            items={[
              { label: "Q8: N = 3", value: CQ_DEFAULT },
              { label: "Q4: N = 5, rear 4 → 0", value: { ops: "1, 2, 3, 4, 5, dequeue, 6", n: 5 } },
              { label: "Overflow", value: { ops: "1, 2, 3, 4", n: 3 } },
            ]}
            onPick={(value) => {
              setOps(value.ops);
              setN(value.n);
            }}
          />
          <TryOwn label='Operations: numbers to enqueue, "dequeue" (up to 12)' value={ops} onValue={setOps} check={opsCheck({ removeWords: ["dequeue", "deq"], sample: CQ_DEFAULT.ops })} />
          <TryOwn label="N, the number of slots (2 to 8)" value={String(n)} onValue={(t) => setN(Number(t))} check={numCheck(2, 8, "N")} maxLength={1} inputMode="numeric" />
        </>
      }
      predict={{ question: "N = 3: enqueue 1, 2, 3; dequeue; enqueue 4. Which slot does 4 go into?", context: "A circular queue stores its items in an array of N slots, numbered 0 to N − 1.", options: ["Slot 0", "Slot 3", "Overflow"], answer: 0, explain: "rear = (2 + 1) % 3 = 0, so 4 reuses slot 0 freed by the dequeue." }}
      challenges={[
        { kind: "choice", prompt: "Circular queue of size 5, rear = 4. The next element is stored at index…", options: ["0", "5", "4"], answer: 0, explain: "rear = (4 + 1) % 5 = 0. Index 5 does not exist in an array of size 5.", hint: "Pick the Q4 example and watch rear wrap.", proof: '[data-proof="ring"]' },
        { kind: "choice", prompt: "Why use a circular queue instead of a plain array queue?", options: ["Slots freed by dequeue can be reused, so the queue is not falsely “full”", "It makes dequeue LIFO", "It removes the need for front"], answer: 0, explain: "In a plain array, rear stops at N − 1 even if the front slots are empty. % N lets rear wrap round into them.", hint: "Read the Key idea panel.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "A circular queue of N slots keeps a count variable. When is it full?", options: ["count == N", "rear == N − 1", "front == rear"], answer: 0, explain: "count tracks the number of elements, so full is count == N and empty is count == 0.", hint: "Try the Overflow example.", proof: '[data-proof="code"]' },
        { kind: "choice", prompt: "N = 3: enqueue 1, 2, 3, dequeue. What does dequeue return, and where is front?", context: "A circular queue stores its items in an array of N slots, numbered 0 to N − 1. front is the index of the first item and starts at 0.", options: ["1, front = 1", "3, front = 2", "1, front = 0"], answer: 0, explain: "x = q[0] = 1; front = (0 + 1) % 3 = 1.", hint: "Step to the dequeue in the Q8 example.", proof: '[data-proof="vars"]' },
      ]}
    />
  );
}

/* ================================================================= 5. Applications: brackets, postfix, infix to postfix */

type AMode = "brackets" | "postfix" | "infix";
const BR_CODE = "for each character c in string:\n    if c is '(' or '{' or '[': push c\n    else:\n        if stack empty: return false\n        t = pop\n        if t does not match c: return false\nreturn stack is empty";
const PF_CODE = "for each token t in expression:\n    if t is an operand: push t\n    else:\n        b = pop; a = pop\n        push (a t b)\nreturn pop";
const IN_CODE = "for each token t:\n    if t is an operand: output t\n    else if t == '(': push t\n    else if t == ')':\n        while top != '(': output pop\n        pop the '('\n    else:  // operator\n        while stack not empty and top != '(' and prec(top) >= prec(t):\n            output pop\n        push t\nwhile stack not empty: output pop";
const A_DEFAULT: Record<AMode, string> = { brackets: "{[()]}", postfix: "5 3 + 8 2 − *", infix: "A + B * C" };
const A_EXAMPLES: Record<AMode, { value: string; label?: string }[]> = {
  brackets: [{ value: "{[()]}" }, { value: "([)]" }, { value: "((" }],
  postfix: [{ value: "5 3 + 8 2 − *", label: "Q7" }, { value: "6 2 / 3 +", label: "Q14" }, { value: "4 2 −", label: "4 2 −" }],
  infix: [{ value: "A + B * C", label: "Q12" }],
};
type AS2 = { tokens: string[]; at: number; tones: (Tone | undefined)[]; stack: string[]; stackTones?: (Tone | undefined)[]; out: string[]; trail: string[]; msg?: Msg };

const OPEN = "([{";
const PAIR: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
const isOp = (t: string) => ["+", "-", "−", "*", "×", "/"].includes(t);
const prec = (t: string) => (["*", "×", "/"].includes(t) ? 2 : ["+", "-", "−"].includes(t) ? 1 : 0);
const tokensOf = (mode: AMode, text: string) => (mode === "postfix" ? text.trim().split(/\s+/).filter(Boolean) : text.replace(/\s+/g, "").split(""));

function appFrames(mode: AMode, text: string): Frame<AS2>[] {
  const tokens = tokensOf(mode, text);
  const tones: (Tone | undefined)[] = tokens.map(() => undefined);
  const stack: string[] = [];
  const out: string[] = [];
  const trail: string[] = [];
  const frames: Frame<AS2>[] = [];
  const snap = (at: number, msg?: Msg, stackTones?: (Tone | undefined)[]): AS2 => ({ tokens, at, tones: [...tones], stack: [...stack], stackTones, out: [...out], trail: [...trail], msg });
  const vars = (t: string | number, extra: [string, string | number][] = []): [string, string | number][] => [[mode === "brackets" ? "c" : "t", t], ...extra, ["stack", show(stack)]];

  if (mode === "brackets") {
    for (let i = 0; i < tokens.length; i++) {
      const c = tokens[i];
      if (OPEN.includes(c)) {
        stack.push(c);
        tones[i] = "look";
        frames.push({
          line: [0, 1],
          caption: `‘${c}’ is an opening bracket: push it.`,
          why: stack.length > 1 ? `‘${c}’ opens inside ‘${stack[stack.length - 2]}’, so it must close before ‘${stack[stack.length - 2]}’ does. Putting it on top makes it the first one a closer will be checked against.` : `We cannot judge ‘${c}’ yet; it waits until its closer arrives. The stack keeps the unmatched openers, newest on top.`,
          vars: vars(c),
          state: snap(i, undefined, stack.map((_, k) => (k === stack.length - 1 ? "look" : undefined))),
        });
        continue;
      }
      if (stack.length === 0) {
        tones[i] = "bad";
        frames.push({ line: [2, 3], caption: `‘${c}’ but the stack is empty: return false. Not balanced.`, why: `Every opener seen so far is already matched, so ‘${c}’ has no partner. More brackets later cannot fix this, so it is safe to stop now.`, vars: vars(c), state: snap(i, { ok: false, text: "Not balanced" }) });
        return frames;
      }
      const t = stack.pop() as string;
      if (PAIR[c] !== t) {
        tones[i] = "bad";
        frames.push({ line: [2, 4, 5], caption: `At ‘${c}’ the top is ‘${t}’: they do not match, so return false. Not balanced.`, why: `‘${t}’ is the most recent unmatched opener, so it must close before any older one. A ‘${c}’ here would close ‘${PAIR[c]}’ while ‘${t}’ is still open inside it: the pairs cross. It is safe to stop now.`, vars: vars(c, [["t", t]]), state: { ...snap(i, { ok: false, text: "Not balanced" }), stack: [...stack, t], stackTones: [...stack.map(() => undefined), "bad"] } });
        return frames;
      }
      tones[i] = "ok";
      const partner = tones.lastIndexOf("look", i);
      if (partner >= 0) tones[partner] = "ok";
      frames.push({ line: [2, 4, 5], caption: `‘${c}’ pops ‘${t}’: they match.`, why: `A closer must close the most recently opened bracket that is still open, and that is exactly the top of the stack. Popping removes the matched pair, so the next closer is checked against the next most recent opener.`, vars: vars(c, [["t", t]]), state: snap(i) });
    }
    const ok = stack.length === 0;
    frames.push({
      line: 6,
      caption: ok ? "End of the string and the stack is empty: balanced." : `End of the string but the stack still holds ${stack.join(" ")}: not balanced.`,
      why: ok ? "Every closer matched the opener on top, and no opener is left waiting. Both conditions are needed: matching alone would accept “((”." : "Each closer matched so far, but these openers never got a closer. That is why the last line checks for an empty stack, not just “no mismatch”.",
      vars: vars("–"),
      state: snap(tokens.length, { ok, text: ok ? "Balanced" : "Not balanced (stack not empty at the end)" }, stack.map(() => (ok ? undefined : "bad"))),
    });
    return frames;
  }

  if (mode === "postfix") {
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (!isOp(t)) {
        stack.push(t);
        trail.push(`${t} → ${show(stack)}`);
        frames.push({ line: [0, 1], caption: `${t} is an operand: push it → ${show(stack)}.`, why: "In postfix an operator comes after its operands, so when we read a number we do not yet know what to do with it. It waits on the stack until an operator needs it.", vars: vars(t), state: snap(i) });
      } else {
        if (stack.length < 2) {
          tones[i] = "bad";
          frames.push({ line: [2, 3], caption: `‘${t}’ needs two values but the stack has ${stack.length}: the expression is not valid postfix.`, why: "Every binary operator must find its two operands already waiting. Too few values means the operator came too early.", vars: vars(t), state: snap(i, { ok: false, text: "Not a valid postfix expression" }) });
          return frames;
        }
        const b = Number(stack.pop());
        const a = Number(stack.pop());
        if ((t === "/") && b === 0) {
          tones[i] = "bad";
          frames.push({ line: [2, 3], caption: `‘/’ with b = 0: division by zero is not allowed.`, why: "The right operand b is 0, and a ÷ 0 has no value, so evaluation must stop.", vars: vars(t, [["a", a], ["b", b]]), state: snap(i, { ok: false, text: "Division by zero" }) });
          return frames;
        }
        const r = t === "+" ? a + b : t === "-" || t === "−" ? a - b : t === "*" || t === "×" ? a * b : a / b;
        const rs = Number.isInteger(r) ? String(r) : String(Math.round(r * 100) / 100);
        stack.push(rs);
        const sym = t === "*" ? "×" : t === "-" ? "−" : t;
        trail.push(`${t} → ${show(stack)}`);
        const order = sym === "+" || sym === "×" ? `For ‘${sym}’ the order does not change the answer, but we keep the rule anyway.` : `Order matters for ‘${sym}’: we need ${a} ${sym} ${b}, not ${b} ${sym} ${a}.`;
        frames.push({
          line: [2, 3, 4],
          caption: `‘${t}’: b = pop = ${b}, a = pop = ${a}; push ${a} ${sym} ${b} = ${rs} → ${show(stack)}.`,
          why: `The operator applies to the two most recent values, which are the top two of the stack. ${a} was pushed before ${b}, so ${b} comes off first and is the right operand. ${order} The result is pushed back because it may be an operand of a later operator.`,
          vars: vars(t, [["a", a], ["b", b]]),
          state: snap(i),
        });
      }
    }
    if (stack.length !== 1) {
      frames.push({ line: 5, caption: `The tokens are used up but the stack holds ${show(stack)}, not one value: the expression is not valid postfix.`, why: "Each operator turns two values into one, so a valid expression leaves exactly one value. More than one means some operands never got an operator.", vars: vars("–"), state: snap(tokens.length, { ok: false, text: "Not a valid postfix expression" }) });
      return frames;
    }
    frames.push({ line: 5, caption: `return pop: the result is ${stack[0]}.`, why: "Each operator replaced two values by one, so after the last operator exactly one value is left: the value of the whole expression. No brackets or precedence rules were needed, because postfix order already says what to compute first.", vars: vars("–"), state: snap(tokens.length, { ok: true, text: `Result ${stack[0]}` }) });
    return frames;
  }

  // infix to postfix
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^[A-Za-z0-9]$/.test(t)) {
      out.push(t);
      frames.push({ line: [0, 1], caption: `${t} is an operand: output it.`, why: "Infix and postfix keep the operands in the same left-to-right order; only the operators move. So an operand can go straight to the output.", vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    } else if (t === "(") {
      stack.push(t);
      frames.push({ line: [0, 2], caption: "‘(’: push it. It holds back the operators until the matching ‘)’.", why: "Everything inside the brackets must be finished before anything outside. ‘(’ acts as a wall: operators above it are never popped by operators that come later inside, and operators below it wait until the ‘)’.", vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    } else if (t === ")") {
      const popped: string[] = [];
      while (stack.length && stack[stack.length - 1] !== "(") {
        const o = stack.pop() as string;
        out.push(o);
        popped.push(o);
      }
      stack.pop();
      frames.push({ line: [3, 4, 5], caption: `‘)’: output ${popped.length ? popped.join(" then ") : "nothing"} until ‘(’, then pop the ‘(’.`, why: "The bracketed part is now complete, so all its waiting operators can be written out. They come off newest first, which is the order the bracket needs. Brackets never appear in postfix, so the ‘(’ is thrown away.", vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    } else {
      const popped: string[] = [];
      while (stack.length && stack[stack.length - 1] !== "(" && prec(stack[stack.length - 1]) >= prec(t)) {
        const o = stack.pop() as string;
        out.push(o);
        popped.push(o);
      }
      const top = stack[stack.length - 1];
      stack.push(t);
      const why = popped.length
        ? `‘${popped.join("’, ‘")}’ on top has greater or equal precedence, so output ${popped.join(" then ")}; then push ${t}.`
        : top == null
          ? `the stack is empty, so push ${t}.`
          : top === "("
            ? `the top is ‘(’, so push ${t}.`
            : `‘${t}’ has higher precedence than ‘${top}’, so push ${t}.`;
      const reason = popped.length
        ? `An operator already on the stack with greater or equal precedence must be applied before ‘${t}’: higher precedence binds tighter, and with equal precedence the left one goes first (left to right). So it is written out now. ‘${t}’ then waits, because its right operand has not been read yet.`
        : top == null || top === "("
          ? `Nothing it could be compared with is waiting${top === "(" ? " inside this bracket" : ""}. ‘${t}’ cannot be output yet because its right operand has not been read, so it waits on the stack.`
          : `‘${t}’ binds tighter than ‘${top}’, so ‘${t}’ must be applied first. Putting it above ‘${top}’ guarantees it comes off, and into the output, before ‘${top}’.`;
      frames.push({ line: popped.length ? [6, 7, 8, 9] : [6, 7, 9], caption: `‘${t}’: ${why}`, why: reason, vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    }
  }
  if (stack.length) {
    const popped = [...stack].reverse();
    out.push(...popped);
    stack.length = 0;
    frames.push({ line: 10, caption: `End: pop ${popped.join(" then ")} → ${out.join(" ")}.`, why: "All operands have now been read, so every waiting operator has both its operands. They come off top first, because the stack is kept so that an operator above another must be applied before it.", vars: vars("–", [["output", out.join(" ")]]), state: snap(tokens.length, { ok: true, text: out.join(" ") }) });
  } else {
    frames.push({ line: 10, caption: `End: the stack is empty → ${out.join(" ")}.`, why: "Every operator has already been written out at the right moment, so nothing is left to flush.", vars: vars("–", [["output", out.join(" ")]]), state: snap(tokens.length, { ok: true, text: out.join(" ") }) });
  }
  return frames;
}

function appCheck(mode: AMode) {
  return (text: string) => {
    const tokens = tokensOf(mode, text);
    if (tokens.length === 0) return `Type something, like ${A_DEFAULT[mode]}.`;
    if (tokens.length > 12) return "Keep it to 12 characters or tokens.";
    if (mode === "brackets") return tokens.every((c) => "()[]{}".includes(c)) ? null : "Use only the brackets ( ) [ ] { }.";
    if (mode === "postfix") {
      for (const t of tokens) if (!isOp(t) && !(/^\d+$/.test(t) && Number(t) <= 99)) return `Put spaces between tokens and use numbers 0 to 99 and + − * /, like ${A_DEFAULT.postfix}.`;
      return null;
    }
    for (const t of tokens) if (!/^[A-Za-z0-9]$/.test(t) && !isOp(t) && !"()".includes(t)) return "Use single letters, + − * / and brackets, like A + B * C.";
    let depth = 0;
    for (const t of tokens) {
      depth += t === "(" ? 1 : t === ")" ? -1 : 0;
      if (depth < 0) return "A ‘)’ comes before its ‘(’.";
    }
    return depth === 0 ? null : "Every ‘(’ needs a matching ‘)’.";
  };
}

export function StackAppsDemo() {
  const [mode, setMode] = useState<AMode>("brackets");
  const [text, setText] = useState(A_DEFAULT.brackets);
  const frames = useMemo(() => appFrames(mode, text), [mode, text]);
  const choose = (m: AMode) => {
    setMode(m);
    setText(A_DEFAULT[m]);
  };
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-apps"
      title="Stack applications: brackets, postfix and infix to postfix"
      caption="The input is read one token at a time (amber). Brackets: openers are pushed and each closer must match the popped top (green) or fails (red). Postfix: numbers are pushed and an operator pops b then a. Infix: letters go to the output and operators wait on the stack. In all three, the stack holds things that are still waiting, and the most recent one is always the one dealt with next."
      idea={
        mode === "brackets"
          ? {
              idea: "Brackets nest: the bracket opened last must close first. That is exactly LIFO, so keep the unmatched openers on a stack and check each closer against the top.",
              correct: "The stack always holds the openers that are still open, in the order they were opened. A string is balanced exactly when every closer matches the most recent open bracket (the top) and nothing is left open at the end, which are the two checks the algorithm makes.",
              cost: "Each character is pushed at most once and popped at most once, so the scan is O(n). In the worst case (all openers) the stack holds n characters: O(n) space.",
            }
          : mode === "postfix"
            ? {
                idea: "In postfix every operator comes right after its two operands, so there are no brackets and no precedence to worry about. A stack keeps the values that are waiting for an operator.",
                correct: "When an operator arrives, its two operands are the two most recent values that are not yet used, which are the top two of the stack. The first one popped is the right operand b, the second is the left operand a. The result replaces them, so after the last operator exactly one value, the answer, is left.",
                cost: "Each token is read once, with at most two pops and one push, so evaluation is O(n) time and O(n) space for the stack.",
              }
            : {
                idea: "Operands keep their order; only operators move. An operator cannot be output until its right operand has been output, so it waits on a stack, and precedence decides who leaves first.",
                correct: "Before pushing an operator, we pop every waiting operator of greater or equal precedence, because those must be applied first (higher precedence, or equal and to the left). This keeps the stack in increasing precedence from bottom to top, so operators come off in the order they must be applied. ‘(’ is a wall that keeps a bracketed part separate until its ‘)’.",
                cost: "Each token is output once, and each operator or ‘(’ is pushed once and popped once, so the conversion is O(n) time and O(n) space.",
              }
      }
      code={mode === "brackets" ? BR_CODE : mode === "postfix" ? PF_CODE : IN_CODE}
      codeLabel={mode === "brackets" ? "Pseudocode (Q6)" : mode === "postfix" ? "Pseudocode (Q14)" : "Pseudocode (Q12)"}
      frames={frames}
      runKey={`${mode}|${text}`}
      isDefault={text === A_DEFAULT[mode]}
      headline={mode === "brackets" ? `Is “${text}” balanced?` : mode === "postfix" ? `Evaluate ${text}` : `Convert ${text} to postfix`}
      render={(f) => {
        const s = f.state;
        return (
          <>
            <ol className="dz-tokens" data-proof="tokens" aria-label={`Input ${s.tokens.join(" ")}`}>
              {s.tokens.map((t, i) => (
                <li key={i} className={`dz-tok${i === s.at && (s.tones[i] == null || s.tones[i] === "look") ? " is-look" : s.tones[i] === "ok" ? " is-ok" : s.tones[i] === "bad" ? " is-bad" : i < s.at && s.tones[i] == null ? " is-done" : ""}`}>
                  {t}
                </li>
              ))}
            </ol>
            <div className="dz-two">
              <DzStack title={mode === "brackets" ? "Stack of opening brackets" : mode === "postfix" ? "Stack of values" : "Operator stack"} label={`Stack ${show(s.stack)}`} proof="stack" items={s.stack.map((text, i) => ({ text, tone: s.stackTones?.[i] }))} />
              {mode === "infix" ? (
                <div className="dz-stack" data-proof="output">
                  <p className="dz-label">Output (postfix)</p>
                  <p className="dz-out">{s.out.length ? s.out.map((t, i) => <span key={`${i}-${t}`}>{t}</span>) : <em>empty</em>}</p>
                </div>
              ) : mode === "postfix" ? (
                <div className="dz-box" data-proof="trail">
                  <p className="dz-label">Stack after every token</p>
                  {s.trail.length ? s.trail.map((t, i) => <p key={i} className="dz-note-line">{t}</p>) : <p className="dz-note-line">…</p>}
                </div>
              ) : null}
            </div>
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Application" value={mode} onChange={choose} options={[{ value: "brackets", label: "Brackets (Q6)" }, { value: "postfix", label: "Postfix (Q7, Q14)" }, { value: "infix", label: "Infix → postfix (Q12)" }]} />
          <TryOwn
            label={mode === "brackets" ? "Your brackets (up to 12)" : mode === "postfix" ? "Your postfix expression, tokens separated by spaces" : "Your infix expression (letters, + − * /, brackets)"}
            value={text}
            onValue={setText}
            check={appCheck(mode)}
            examples={A_EXAMPLES[mode]}
          />
        </>
      }
      predict={{ question: "Is “([)]” balanced?", options: ["No: at ‘)’ the top is ‘[’", "Yes: two of each kind"], answer: 0, explain: "A closing bracket must match the most recent opening bracket, which is ‘[’, not ‘(’." }}
      challenges={[
        { kind: "choice", prompt: "5 3 + 8 2 − * evaluates to…", context: "This is a postfix expression: each operator comes after its two operands.", options: ["48", "16", "64"], answer: 0, explain: "5 + 3 = 8, 8 − 2 = 6, then 8 × 6 = 48.", hint: "Choose Postfix and play the Q7 example.", proof: '[data-proof="trail"]' },
        { kind: "choice", prompt: "A + B * C in postfix is…", options: ["A B C * +", "A B + C *", "A B C + *"], answer: 0, explain: "‘*’ has higher precedence than ‘+’, so * is pushed on top of + and popped first.", hint: "Choose Infix → postfix.", proof: '[data-proof="output"]' },
        { kind: "choice", prompt: "Why is a stack the right tool for matching brackets?", options: ["The bracket opened last must be closed first, which is LIFO", "Brackets must be closed in the order they were opened", "It counts the brackets of each kind"], answer: 0, explain: "Brackets nest, so a closer always belongs to the most recent open bracket: the top of the stack. Counting alone would wrongly accept “([)]”.", hint: "Read the Key idea panel in Brackets mode.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "Why is “((” not balanced?", options: ["The stack is not empty at the end", "A closer did not match", "It is balanced"], answer: 0, explain: "Both ‘(’ are still waiting on the stack when the string ends.", hint: "Try the (( chip in Brackets.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

/* ================================================================= 6. Next smaller element */

const NSE_CODE = "result[i] = -1 for all i; stack = empty\nfor i = 0 to n-1:\n    while stack not empty and a[stack.top] > a[i]:\n        result[stack.pop()] = a[i]\n    push i\nreturn result";
type NS = { i: number | null; stack: number[]; result: number[]; filled: number[]; justFilled: number | null; done: boolean };

function nseFrames(a: number[]): Frame<NS>[] {
  const n = a.length;
  const result = Array(n).fill(-1);
  const filled: number[] = [];
  const stack: number[] = [];
  let pushes = 0;
  let pops = 0;
  const vars = (i: number | string): [string, string | number][] => [["i", i], ["a[i]", typeof i === "number" ? a[i] : "–"], ["stack", show(stack)], ["pushes", pushes], ["pops", pops]];
  const snap = (i: number | null, justFilled: number | null = null, done = false): NS => ({ i, stack: [...stack], result: [...result], filled: [...filled], justFilled, done });
  const frames: Frame<NS>[] = [{ line: 0, caption: "result[i] = −1 for every i; the stack of indexes is empty.", why: "−1 is the answer for “no smaller value to the right”. Starting with it means any index that never gets popped already has the right answer at the end.", vars: vars("–"), state: snap(null) }];
  for (let i = 0; i < n; i++) {
    let first = true;
    while (stack.length && a[stack[stack.length - 1]] > a[i]) {
      const j = stack.pop() as number;
      pops++;
      result[j] = a[i];
      filled.push(j);
      frames.push({
        line: [1, 2, 3],
        caption: `a[${j}] = ${a[j]} > a[${i}] = ${a[i]}: pop ${j} and set result[${j}] = ${a[i]}.`,
        why: first
          ? `If any value between index ${j} and ${i} were smaller than ${a[j]}, it would already have popped ${j}. Index ${j} is still waiting, so ${a[i]} is the first smaller value to its right. The answer is final, so ${j} leaves the stack for good.`
          : `Popping does not stop at one: the next index down, ${j}, is also waiting and ${a[j]} > ${a[i]}. By the same argument nothing between them was smaller than ${a[j]}, so ${a[i]} is its answer too.`,
        vars: vars(i),
        state: snap(i, j),
      });
      first = false;
    }
    stack.push(i);
    pushes++;
    const top = stack.length > 1 ? stack[stack.length - 2] : null;
    frames.push({
      line: [1, 2, 4],
      caption: top == null ? `i = ${i}: the stack is empty, so push ${i} (a = ${a[i]}). It waits for a smaller value.` : `i = ${i}: a[${top}] = ${a[top]} is not > ${a[i]}, so stop popping and push ${i}.`,
      why:
        top == null
          ? `Nothing to the right of ${i} has been seen yet, so its answer is unknown. It waits on the stack.`
          : `It is safe to stop here. The stack’s values increase from bottom to top, so every index below ${top} has a value ≤ ${a[top]} ≤ ${a[i]}: ${a[i]} cannot be the answer for any of them. Index ${i} now waits on top, keeping the order increasing.`,
      vars: vars(i),
      state: snap(i),
    });
  }
  frames.push({ line: 5, caption: `End. Indexes left on the stack (${stack.join(", ") || "none"}) keep −1. result = ${show(result.map((v) => (v === -1 ? "−1" : v)))}.`, why: `No later value was smaller than these, otherwise they would have been popped, so −1 is correct. In total there were ${pushes} pushes and ${pops} pops: at most 2n = ${2 * n} stack operations, so the whole scan is O(n).`, vars: vars("–"), state: snap(null, null, true) });
  return frames;
}

export function NextSmallerDemo() {
  const [list, setList] = useState([4, 8, 5, 2, 25]);
  const frames = useMemo(() => nseFrames(list), [list]);
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-nse"
      title="Next smaller element: indexes wait on a stack"
      caption="i moves left to right (amber). Indexes still waiting for a smaller value sit on the stack (blue). When a smaller value arrives, it pops every larger index on top and becomes their answer (green). Anything left at the end keeps −1. The stack only holds indexes whose answer is still unknown, and that is what makes one pass enough."
      idea={{
        idea: "Instead of looking right from every index (two nested loops), scan once and let each new value answer the earlier indexes that are still waiting. The waiting indexes are kept on a stack.",
        correct: "The values on the stack never decrease from bottom to top: a new value first pops every larger value. So when a[i] arrives, the indexes it can answer are all at the top, and popping can stop at the first value ≤ a[i], since everything below is ≤ it too. An index is popped by the first smaller value to its right; an index never popped has no smaller value to its right and keeps −1.",
        cost: "Each index is pushed exactly once and popped at most once, so the total work of the inner while loop over the whole scan is at most n pops. That gives O(n) time, against O(n²) for checking every pair. The stack uses O(n) space.",
      }}
      code={NSE_CODE}
      codeLabel="Pseudocode (Q10)"
      frames={frames}
      runKey={list.join()}
      isDefault={list.join() === "4,8,5,2,25"}
      headline={`a = ${show(list)}`}
      render={(f) => {
        const s = f.state;
        return (
          <>
            <DzArray
              name="a"
              proof="array"
              label={`a = ${show(list)}`}
              values={list}
              tones={list.map((_, k): Tone | undefined => (k === s.i ? "look" : s.stack.includes(k) ? "alt" : s.filled.includes(k) ? "ok" : undefined))}
              pointers={s.i != null ? [{ at: s.i, label: "i", tone: "look" }] : []}
            />
            <DzArray
              name="result"
              proof="result"
              label={`result = ${show(s.result)}`}
              values={s.result.map((v) => (v === -1 ? "−1" : v))}
              tones={s.result.map((_, k): Tone | undefined => (k === s.justFilled ? "ok" : s.filled.includes(k) ? "main" : s.done ? undefined : "faint"))}
            />
            <div className="dz-two">
              <DzStack title="Stack of indexes" label={`Stack ${show(s.stack)}`} proof="stack" items={s.stack.map((k) => ({ text: `${k} (a = ${list[k]})`, tone: "alt" as Tone }))} />
              {s.done ? <DzResult>result = {show(s.result.map((v) => (v === -1 ? "−1" : v)))}</DzResult> : null}
            </div>
          </>
        );
      }}
      controls={<TryOwn label="Your array (2 to 10 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={listCheck({ min: 0, max: 99, minLen: 2, maxLen: 10, sample: "4, 8, 5, 2, 25" })} examples={[{ value: "4, 8, 5, 2, 25" }]} />}
      predict={{ question: "a = [4, 8, 5, 2, 25]. When 5 arrives (i = 2), which index is popped?", context: "Next smaller element with a stack: for each i from left to right, while a[top index] > a[i], pop that index and set its answer to a[i]; then push i.", options: ["1 (a = 8)", "0 (a = 4)", "None"], answer: 0, explain: "8 > 5, so index 1 gets result 5. 4 is not > 5, so index 0 stays." }}
      challenges={[
        { kind: "choice", prompt: "result for [4, 8, 5, 2, 25] is…", context: "Next smaller element: result[i] is the first value to the right of a[i] that is smaller than a[i], or −1 if there is none. It is found in one left-to-right scan with a stack: each new a[i] keeps popping while the top's value is bigger than a[i].", options: ["[2, 5, 2, −1, −1]", "[2, 5, 2, 25, −1]", "[−1, 5, 2, −1, −1]"], answer: 0, explain: "2 answers 4 and 5, 5 answers 8, and 2 and 25 have no smaller value to their right.", hint: "Play to the end and read the result row.", proof: '[data-proof="result"]' },
        { kind: "choice", prompt: "What does the stack store?", context: "Next smaller element: result[i] is the first value to the right of a[i] that is smaller than a[i], or −1 if there is none. It is found in one left-to-right scan with a stack: each new a[i] keeps popping while the top's value is bigger than a[i].", options: ["Indexes still waiting for an answer", "The answers", "Values in sorted order"], answer: 0, explain: "It keeps indexes whose next smaller element is not yet known.", hint: "Read the stack frames.", proof: '[data-proof="stack"]' },
        { kind: "choice", prompt: "When a[i] stops the popping, why is it safe not to look further down the stack?", context: "Next smaller element: result[i] is the first value to the right of a[i] that is smaller than a[i], or −1 if there is none. It is found in one left-to-right scan with a stack: each new a[i] keeps popping while the top's value is bigger than a[i].", options: ["Values below the top are no larger than the top, so a[i] cannot be smaller than them either", "The rest of the stack is already answered", "The loop has a fixed limit"], answer: 0, explain: "The stack values never decrease upwards. If the top is ≤ a[i], everything below is ≤ a[i] too.", hint: "Read Why it works in the Key idea panel.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "Why is the method O(n)?", context: "Next smaller element: result[i] is the first value to the right of a[i] that is smaller than a[i], or −1 if there is none. It is found in one left-to-right scan with a stack: each new a[i] keeps popping while the top's value is bigger than a[i].", options: ["Each index is pushed and popped at most once", "It sorts the array first", "It checks every pair"], answer: 0, explain: "pushes = n and pops ≤ n, whatever the values.", hint: "Watch the pushes and pops counters.", proof: '[data-proof="vars"]' },
      ]}
    />
  );
}

/* ================================================================= 7. Max stack and stack using two queues */

type TMode = "max" | "queues";
const MAX_CODE = "push(x): push x onto main\n         if maxStack empty or x >= maxStack.top: push x onto maxStack\npop():   x = main.pop()\n         if x == maxStack.top: maxStack.pop()\n         return x\ngetMax(): return maxStack.top";
const TQ_CODE = 'push(x): enqueue x into q2\n         while q1 not empty: enqueue(q2, dequeue(q1))\n         swap q1 and q2\npop():   if q1 is empty: print "Underflow"; return\n         return dequeue(q1)';
const T_DEFAULT: Record<TMode, string> = { max: "3, 7, 5, max, pop, max, pop, max", queues: "1, 2, pop" };
type TS = { main: number[]; maxS: number[]; q1: number[]; q2: number[]; hot: "main" | "max" | "both" | null; msg?: Msg; work: { push: number; pop: number } };

function twoFrames(mode: TMode, ops: Op[]): Frame<TS>[] {
  const main: number[] = [];
  const maxS: number[] = [];
  let q1: number[] = [];
  let q2: number[] = [];
  const work = { push: 0, pop: 0 };
  const frames: Frame<TS>[] = [];
  const snap = (hot: TS["hot"], msg?: Msg): TS => ({ main: [...main], maxS: [...maxS], q1: [...q1], q2: [...q2], hot, msg, work: { ...work } });
  if (mode === "max") {
    const vars = (x: number | string): [string, string | number][] => [["x", x], ["main", show(main)], ["maxStack", show(maxS)], ["getMax", maxS.length ? maxS[maxS.length - 1] : "–"]];
    frames.push({ line: -1, caption: "main and maxStack both start empty.", why: "Finding the maximum by scanning main would cost O(n) every time. Instead, maxStack will record the maximum as it changes, so the answer is always ready on its top.", vars: vars("–"), state: snap(null) });
    for (const op of ops) {
      if (op.kind === "add") {
        const x = op.value;
        main.push(x);
        const goes = maxS.length === 0 || x >= maxS[maxS.length - 1];
        const old = maxS[maxS.length - 1];
        if (goes) maxS.push(x);
        frames.push({
          line: [0, 1],
          caption: goes ? `push ${x}: onto main, and ${old == null ? "maxStack is empty" : `${x} ≥ ${old}`}, so onto maxStack too.` : `push ${x}: onto main only, because ${x} < ${old} (the current max).`,
          why: goes
            ? old != null && x === old
              ? `${x} equals the current max, and it is still pushed (≥, not >). If two copies of ${x} are on main, maxStack needs two copies too; otherwise popping one ${x} would wrongly remove the max while the other ${x} is still there.`
              : old == null
                ? `${x} is the only value in main, so it is the maximum.`
                : `${x} is now the largest value in main, so it is the new maximum. The old maximum (${old}) stays underneath and comes back when ${x} is popped.`
            : `${x} < ${old}, and ${old} sits below ${x} in main. So ${x} will be popped before ${old}, and while ${x} is in the stack it can never be the maximum. maxStack does not need it.`,
          vars: vars(x),
          state: snap(goes ? "both" : "main"),
        });
      } else if (op.kind === "remove") {
        if (!main.length) {
          frames.push({ line: 2, caption: "pop: main is empty, so there is nothing to pop.", why: "An empty stack has no top to remove; this is underflow.", vars: vars("–"), state: snap(null, { ok: false, text: "Nothing to pop" }) });
          continue;
        }
        const x = main.pop() as number;
        const same = x === maxS[maxS.length - 1];
        if (same) maxS.pop();
        frames.push({
          line: [2, 3, 4],
          caption: same ? `pop: x = ${x}, which is maxStack.top, so pop maxStack too.` : `pop: x = ${x}, not maxStack.top (${maxS[maxS.length - 1]}), so the max stays ${maxS[maxS.length - 1]}.`,
          why: same
            ? maxS.length
              ? `${x} has left main, so it can no longer be the maximum. The value now on top of maxStack, ${maxS[maxS.length - 1]}, was the maximum just before ${x} was pushed, so it is the maximum again.`
              : `${x} has left main and no maximum is left: the stack is empty.`
            : `${x} was never put on maxStack (it was smaller than the max when it came in), so the maximum is unchanged.`,
          vars: vars(x),
          state: snap(null),
        });
      } else {
        if (!maxS.length) {
          frames.push({ line: 5, caption: "getMax: the stack is empty, so there is no maximum.", why: "maxStack is empty exactly when main is empty, so there is nothing to report.", vars: vars("–"), state: snap(null, { ok: false, text: "Stack empty" }) });
          continue;
        }
        frames.push({ line: 5, caption: `getMax: return maxStack.top = ${maxS[maxS.length - 1]}, in O(1).`, why: "Every push and pop kept maxStack.top equal to the largest value in main, so no search is needed: one read gives the answer.", vars: vars("–"), state: snap("max", { ok: true, text: `getMax = ${maxS[maxS.length - 1]}` }) });
      }
    }
    return frames;
  }
  const vars = (x: number | string): [string, string | number][] => [["x", x], ["q1", show(q1)], ["q2", show(q2)], ["moves in last push", work.push]];
  frames.push({ line: -1, caption: "q1 and q2 start empty. The front of q1 will always be the newest element (the top).", why: "A queue can only remove from its front, but a stack must remove the newest item. So we arrange q1 newest-first: then a plain dequeue gives exactly what pop needs.", vars: vars("–"), state: snap(null) });
  for (const op of ops) {
    if (op.kind === "add") {
      const x = op.value;
      work.push = 0;
      q2.push(x);
      frames.push({ line: 0, caption: `push ${x}: enqueue ${x} into q2 → q2 = ${show(q2)}.`, why: `${x} goes into the empty queue first, so it will be at the front. Everything older must end up behind it.`, vars: vars(x), state: snap(null) });
      while (q1.length) {
        const y = q1.shift() as number;
        q2.push(y);
        work.push++;
        frames.push({ line: 1, caption: `Move ${y} from the front of q1 to the rear of q2 → q2 = ${show(q2)}.`, why: `q1 is already newest-first, and moving items one by one keeps their order. So q2 becomes ${x}, then the old stack in the same newest-first order. This loop is why push costs O(n).`, vars: vars(x), state: snap(null) });
      }
      [q1, q2] = [q2, []];
      frames.push({ line: 2, caption: `swap q1 and q2 → q1 = ${show(q1)}, so ${x} is at the front.`, why: "Swapping only renames the two queues; no element moves. Now q1 is newest-first again and q2 is empty, ready for the next push.", vars: vars(x), state: snap(null) });
    } else {
      if (!q1.length) {
        frames.push({ line: 3, caption: 'pop: q1 is empty, so print "Underflow".', why: "All elements live in q1 between operations, so an empty q1 means an empty stack.", vars: vars("–"), state: snap(null, { ok: false, text: "Underflow" }) });
        continue;
      }
      const x = q1.shift() as number;
      work.pop = 1;
      frames.push({ line: [3, 4], caption: `pop: dequeue(q1) returns ${x}, the last one pushed (LIFO).`, why: "All the reordering was paid for during push, so pop is a single O(1) dequeue. The remaining q1 is still newest-first.", vars: vars(x), state: snap(null, { ok: true, text: `pop → ${x}` }) });
    }
  }
  return frames;
}

function QueueRow({ name, values, proof }: { name: string; values: number[]; proof: string }) {
  return values.length ? (
    <DzArray name={name} proof={proof} label={`${name} = ${show(values)}`} values={values} pointers={[{ at: 0, label: "front", tone: "look" }]} />
  ) : (
    <div className="dz-arr-wrap" data-proof={proof}>
      <p className="dz-arr-name">{name}</p>
      <p className="dz-note-line">empty</p>
    </div>
  );
}

export function TwoStructuresDemo() {
  const [mode, setMode] = useState<TMode>("max");
  const [text, setText] = useState(T_DEFAULT.max);
  const frames = useMemo(() => twoFrames(mode, toOps(text, "max")), [mode, text]);
  const choose = (m: TMode) => {
    setMode(m);
    setText(T_DEFAULT[m]);
  };
  return (
    <AlgoDemo
      topicId="dstacks"
      conceptId="daa-s-two"
      title={mode === "max" ? "Max stack: the helper stack always knows the maximum" : "Stack using two queues: push does the work"}
      caption={mode === "max" ? "The main stack and the max stack sit side by side. A value goes onto maxStack only if it is ≥ the current max, and leaves it when it leaves main, so getMax just reads maxStack.top. The extra stack remembers the earlier maximums, which is why the max is never lost after a pop." : "Each push puts x in the empty q2, moves all of q1 behind it, then swaps the names. The newest element is always at the front of q1, so pop is a single dequeue. A queue's order is turned into a stack's order by doing the reversing work in push."}
      idea={
        mode === "max"
          ? {
              idea: "The maximum of a stack only changes at the top, and when the top is popped the maximum goes back to what it was before that push. So the history of maximums is itself LIFO: keep it on a second stack.",
              correct: "maxStack.top is always the largest value in main. A value smaller than the current max is never the max while it is in the stack, because the larger value below it cannot leave first, so it is skipped. A value ≥ the max becomes the new max and is pushed; when it is popped from main it is popped from maxStack too, uncovering the previous max. Pushing on equal values (≥) keeps duplicates counted correctly.",
              cost: "push, pop and getMax each do a constant amount of work on two stacks, so all are O(1). The price is extra space: up to n values on maxStack (for example when values arrive in increasing order).",
            }
          : {
              idea: "A queue removes the oldest item but a stack must remove the newest. Fix the order at push time: put the new item in an empty queue and move all the older items behind it, so the queue is always newest-first.",
              correct: "Before each push, q1 holds the stack newest-first. The new x goes in first, the old items follow in the same order, and the swap makes this q1. So q1 is newest-first after every push, and its front is always the top of the stack.",
              cost: "push moves all n existing items, so it is O(n); pop is one dequeue, O(1). The other way round also works (cheap push, pop moves n − 1 items), but one of the two operations must pay O(n).",
            }
      }
      code={mode === "max" ? MAX_CODE : TQ_CODE}
      codeLabel={mode === "max" ? "Pseudocode (Q15)" : "Pseudocode (Q13)"}
      frames={frames}
      runKey={`${mode}|${text}`}
      isDefault={text === T_DEFAULT[mode]}
      headline={text}
      render={(f) => {
        const s = f.state;
        return (
          <>
            {mode === "max" ? (
              <div className="dz-two">
                <DzStack title="main" label={`main ${show(s.main)}`} proof="main" items={s.main.map((v, i) => ({ text: String(v), tone: (s.hot && s.hot !== "max" && i === s.main.length - 1 ? "look" : undefined) as Tone | undefined }))} />
                <DzStack title="maxStack" label={`maxStack ${show(s.maxS)}`} proof="maxstack" items={s.maxS.map((v, i) => ({ text: String(v), tone: (i === s.maxS.length - 1 ? (s.hot === "max" ? "ok" : s.hot === "both" ? "look" : "main") : undefined) as Tone | undefined }))} />
              </div>
            ) : (
              <>
                <QueueRow name="q1" values={s.q1} proof="q1" />
                <QueueRow name="q2" values={s.q2} proof="q2" />
                <DzOps
                  title="Work per operation (elements moved)"
                  items={[
                    { label: "last push", value: s.work.push + 1, tone: "bad", note: `1 enqueue + ${s.work.push} moved from q1: O(n)` },
                    { label: "pop", value: 1, tone: "ok", note: "one dequeue: O(1)" },
                  ]}
                />
              </>
            )}
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Structure" value={mode} onChange={choose} options={[{ value: "max", label: "Max stack (Q15)" }, { value: "queues", label: "Stack using two queues (Q13)" }]} />
          <TryOwn
            label={mode === "max" ? 'Operations: numbers to push, "pop", "max" for getMax (up to 12)' : 'Operations: numbers to push, "pop" (up to 12)'}
            value={text}
            onValue={setText}
            check={opsCheck({ removeWords: ["pop"], peekWord: mode === "max" ? "max" : undefined, sample: T_DEFAULT[mode] })}
            examples={mode === "max" ? [{ value: T_DEFAULT.max, label: "Q15" }] : [{ value: T_DEFAULT.queues, label: "Q13" }, { value: "1, 2, 3, 4, pop", label: "4 pushes" }]}
          />
        </>
      }
      predict={{ question: "Max stack: push 3, 7, 5. What is in maxStack?", context: "Max stack: next to the main stack there is a second stack, maxStack. push(x) also pushes x onto maxStack if it is empty or x ≥ its top; pop() also pops maxStack if the popped value equals its top.", options: ["[3, 7]", "[3, 7, 5]", "[7]"], answer: 0, explain: "5 < 7, so 5 goes onto main only." }}
      challenges={[
        { kind: "choice", prompt: "push 3, 7, 5; pop; pop. What is getMax now?", context: "Max stack: next to the main stack there is a second stack, maxStack. push(x) also pushes x onto maxStack if it is empty or x ≥ its top; pop() also pops maxStack if the popped value equals its top.", options: ["3", "7", "5"], answer: 0, explain: "pop 5 leaves the max at 7; pop 7 also pops maxStack, leaving [3].", hint: "Play the Q15 example to the end.", proof: '[data-proof="maxstack"]' },
        { kind: "choice", prompt: "Why is getMax O(1)?", context: "Max stack: next to the main stack there is a second stack, maxStack. push(x) also pushes x onto maxStack if it is empty or x ≥ its top; pop() also pops maxStack if the popped value equals its top.", options: ["It only reads maxStack.top", "It scans main", "It sorts main"], answer: 0, explain: "maxStack always has the current maximum on its top.", hint: "Read the last code line.", proof: '[data-proof="code"]' },
        { kind: "choice", prompt: "Max stack: why can a pushed value smaller than the current max be left off maxStack?", context: "Max stack: next to the main stack there is a second stack, maxStack. push(x) also pushes x onto maxStack if it is empty or x ≥ its top; pop() also pops maxStack if the popped value equals its top.", options: ["The larger value below it cannot leave first, so it is never the max while it is there", "Small values are never popped", "maxStack only stores even values"], answer: 0, explain: "A smaller value on top of a larger one always leaves first (LIFO), so it can never be the maximum during its time in the stack.", hint: "Read Why it works in Max stack mode.", proof: '[data-proof="idea"]' },
        { kind: "choice", prompt: "Stack using two queues: which operation is O(n)?", context: "Here push(x) puts x into the empty queue q2, moves every item of q1 in behind it, then swaps q1 and q2. pop() takes one item from q1.", options: ["push", "pop", "Both"], answer: 0, explain: "push moves every element of q1 behind the new one; pop is one dequeue.", hint: "Switch to two queues and try 4 pushes.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}
