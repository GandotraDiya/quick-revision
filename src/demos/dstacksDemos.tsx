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
  const frames: Frame<SQ>[] = [{ line: -1, caption: `Both are empty and can hold ${SQ_CAP} items. Each number goes into both; "out" removes one from each.`, vars: vars(), state: snap(false, false) }];
  for (const op of ops) {
    if (op.kind === "add") {
      if (stack.length === SQ_CAP) {
        frames.push({ line: [0, 2], caption: `push ${op.value}: both are full (${SQ_CAP} items), so this is overflow. Nothing is added.`, vars: vars(), state: snap(true, false, { ok: false, text: "Overflow: the stack and the queue are full" }) });
        continue;
      }
      stack.push(op.value);
      queue.push(op.value);
      frames.push({ line: [0, 2], caption: `push ${op.value} goes on the top of the stack; enqueue ${op.value} joins the rear of the queue.`, vars: vars(), state: snap(false, true) });
    } else {
      if (stack.length === 0) {
        frames.push({ line: [1, 3], caption: "out: both are empty, so this is underflow. Nothing comes out.", vars: vars(), state: snap(true, false, { ok: false, text: "Underflow: nothing to remove" }) });
        continue;
      }
      const s = stack.pop() as number;
      const q = queue.shift() as number;
      outS.push(s);
      outQ.push(q);
      frames.push({ line: [1, 3], caption: `pop gives ${s} (the last in); dequeue gives ${q} (the first in).`, vars: vars(), state: snap(false, false) });
    }
  }
  if (outS.length) {
    const last = frames[frames.length - 1];
    frames.push({ line: -1, caption: `Done. The stack gave out ${outS.join(", ")} (LIFO); the queue gave out ${outQ.join(", ")} (FIFO).`, vars: vars(), state: { ...last.state, flash: false, added: false, msg: { ok: true, text: `Stack: ${outS.join(", ")} · Queue: ${outQ.join(", ")}` } } });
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
      caption="The same numbers go into a stack (on the left, top at the top) and a queue (on the right, front to rear). On each “out”, the stack gives back the newest item and the queue gives back the oldest."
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
        { kind: "choice", prompt: "After 1, 2, 3, out, out, what did the stack give out?", options: ["3, 2", "1, 2", "2, 3"], answer: 0, explain: "LIFO: pop takes the top each time, 3 then 2.", hint: "Read the pop row.", proof: '[data-proof="out"]' },
        { kind: "choice", prompt: "And the queue?", options: ["1, 2", "3, 2", "2, 1"], answer: 0, explain: "FIFO: dequeue takes the front each time, 1 then 2.", hint: "Read the deq row.", proof: '[data-proof="out"]' },
        { kind: "choice", prompt: "Undo in an editor should use…", options: ["A stack", "A queue"], answer: 0, explain: "Undo reverses the most recent action first: last in, first out.", hint: "Which one gives back the newest item?", proof: '[data-proof="stack"]' },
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
  const frames: Frame<AS>[] = [{ line: -1, caption: `top = −1: the stack is empty. MAX = ${max}, so the indexes are 0 to ${max - 1}.`, vars: vars(), state: snap(false, null) }];
  for (const op of ops) {
    const top = s.length - 1;
    if (op.kind === "add") {
      x = op.value;
      if (top === max - 1) {
        frames.push({ line: 0, caption: `push ${op.value}: top == MAX − 1 (${top} == ${max - 1}), so print "Overflow". ${op.value} is not added.`, vars: vars(), state: snap(true, null, { ok: false, text: `Overflow on push ${op.value}` }) });
        continue;
      }
      s.push(op.value);
      frames.push({ line: [0, 1], caption: `push ${op.value}: top = ${top + 1}; s[${top + 1}] = ${op.value} → ${show(s)}.${top + 1 === max - 1 ? " top = MAX − 1: the stack is now full." : ""}`, vars: vars(), state: snap(false, top + 1) });
    } else if (op.kind === "remove") {
      if (top === -1) {
        frames.push({ line: 2, caption: 'pop: top == −1, so print "Underflow". There is nothing to pop.', vars: vars(), state: snap(true, null, { ok: false, text: "Underflow on pop" }) });
        continue;
      }
      x = s[top];
      returned = x;
      s.pop();
      frames.push({ line: [2, 3], caption: `pop: x = s[${top}] = ${x}; top = ${top - 1}; return ${x} → ${show(s)}.`, vars: vars(), state: snap(false, null) });
    } else {
      if (top === -1) {
        frames.push({ line: 4, caption: 'peek: top == −1, so print "Stack empty".', vars: vars(), state: snap(true, null, { ok: false, text: "Stack empty" }) });
        continue;
      }
      returned = s[top];
      frames.push({ line: [4, 5], caption: `peek: return s[${top}] = ${s[top]}. The stack does not change.`, vars: vars(), state: snap(false, top) });
    }
  }
  const last = frames[frames.length - 1].state;
  if (!last.msg) {
    const top = s.length - 1;
    frames.push({ line: -1, caption: `Final stack ${show(s)}, top = ${top}${top === max - 1 ? " = MAX − 1, so it is full" : ""}.`, vars: vars(), state: { ...last, flash: false, msg: { ok: true, text: `${show(s)}, top = ${top}${returned !== "–" ? ` · last returned ${returned}` : ""}` } } });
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
      caption="The stack is an array s[0 … MAX−1]; dashed boxes are free places. push raises top, pop lowers it, and peek only reads s[top]. A push when top == MAX − 1 overflows and a pop when top == −1 underflows: the stack shakes red."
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
      predict={{ question: "MAX = 3: push 5, push 8, pop, push 3, push 9. Is the stack full at the end?", options: ["Yes, top = 2 = MAX − 1", "No, top = 1", "It overflowed"], answer: 0, explain: "The stack is [5, 3, 9]: three items in three places, top = 2." }}
      challenges={[
        { kind: "choice", prompt: "After push 5, push 8, pop, push 3, push 9 (MAX = 3), the stack is…", options: ["[5, 3, 9]", "[5, 8, 3]", "[8, 3, 9]"], answer: 0, explain: "pop removed 8, then 3 and 9 were pushed.", hint: "Play the Q5 example to the end.", proof: '[data-proof="stack"]' },
        { kind: "choice", prompt: "MAX = 2: push 1, push 2, push 3. When does overflow happen?", options: ["On the third push", "On the second push", "Never"], answer: 0, explain: "After two pushes top = 1 = MAX − 1, so the third push overflows.", hint: "Pick the Q2 example.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "What is top for an empty array stack?", options: ["−1", "0", "MAX"], answer: 0, explain: "top is the index of the last element, so an empty stack has top = −1.", hint: "Look at the first step.", proof: '[data-proof="top"]' },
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
  frames.push({ line: -1, caption: mode === "stack" ? "top = NULL: the stack is empty. There is no size limit." : "front = rear = NULL: the queue is empty.", vars: vars(), state: { nodes: [], tags: [] } });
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
      frames.push({ line: mode === "stack" ? 0 : wasEmpty ? [0, 1] : [0, 2], caption, vars: vars(), state: { nodes: nodes({ enter: node.id }), tags: tags(list) } });
    } else if (op.kind === "remove") {
      if (list.length === 0) {
        frames.push({ line: mode === "stack" ? 1 : 3, caption: `${mode === "stack" ? "pop: top" : "dequeue: front"} == NULL, so print "Underflow".`, vars: vars(), state: { nodes: [], tags: [], msg: { ok: false, text: "Underflow" } } });
        continue;
      }
      const gone = list[0];
      const rest = list.slice(1);
      x = gone.val;
      const shown = nodes({ leave: gone.id });
      list = rest;
      if (mode === "stack") {
        frames.push({ line: [1, 2], caption: `pop: x = top.data = ${gone.val}; top = top.next (${v(rest[0])}); return ${gone.val}.`, vars: vars(), state: { nodes: shown, tags: tags(rest) } });
      } else {
        const empty = rest.length === 0;
        frames.push({ line: empty ? [3, 4, 5, 6] : [3, 4, 6], caption: `dequeue: x = front.data = ${gone.val}; front = front.next (${v(rest[0])}).${empty ? " front == NULL, so rear = NULL too: front = rear = NULL." : ""} Return ${gone.val}.`, vars: vars(), state: { nodes: shown, tags: tags(rest) } });
      }
    } else {
      if (list.length === 0) {
        frames.push({ line: 3, caption: 'peek: top == NULL, so print "Stack empty".', vars: vars(), state: { nodes: [], tags: [], msg: { ok: false, text: "Stack empty" } } });
        continue;
      }
      x = list[0].val;
      frames.push({ line: [3, 4], caption: `peek: return top.data = ${list[0].val}. Nothing changes.`, vars: vars(), state: { nodes: list.map((n, i) => ({ ...n, tone: i === 0 ? ("look" as Tone) : undefined })), tags: tags(list), msg: { ok: true, text: `peek returns ${list[0].val}` } } });
    }
  }
  const lastMsg = frames[frames.length - 1].state.msg;
  if (!lastMsg || lastMsg.ok) {
    const text = list.length ? list.map((n) => n.val).join(" → ") : mode === "stack" ? "empty (top = NULL)" : "empty (front = rear = NULL)";
    frames.push({ line: -1, caption: `Done: ${mode === "stack" ? "top" : "front"} → ${text}.`, vars: vars(), state: { nodes: nodes(), tags: tags(list), msg: lastMsg ?? { ok: true, text } } });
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
      caption="Stack: new nodes drop in at the head, which is top, and pop takes the head. Queue: new nodes join at rear and leave from front; when the last node leaves, rear becomes NULL too."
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
        { kind: "choice", prompt: "Queue: enqueue 5, 7; dequeue; dequeue. What are front and rear now?", options: ["Both NULL", "front 7, rear NULL", "front NULL, rear 7"], answer: 0, explain: "When the last node is removed, rear must also become NULL.", hint: "Switch to Queue and play to the end.", proof: '[data-proof="answer"]' },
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
  const frames: Frame<CQ>[] = [{ line: 0, caption: `front = 0; rear = −1; count = 0. ${n} empty slots, numbered 0 to ${n - 1}.`, vars: vars(), state: snap({}) }];
  for (const op of ops) {
    if (op.kind === "add") {
      x = op.value;
      if (count === n) {
        frames.push({ line: 1, caption: `enqueue ${op.value}: count == N (${n}), so print "Overflow".`, vars: vars(), state: snap({ flash: true, msg: { ok: false, text: `Overflow on enqueue ${op.value}` } }) });
        continue;
      }
      const old = rear;
      rear = (rear + 1) % n;
      q[rear] = op.value;
      count++;
      const wrapped = old === n - 1;
      frames.push({ line: [1, 2], caption: `enqueue ${op.value}: rear = (${old} + 1) % ${n} = ${rear}; q[${rear}] = ${op.value}; count = ${count}.${wrapped ? ` rear wraps from ${n - 1} back to 0.` : ""}`, vars: vars(), state: snap({ hot: rear, wrap: wrapped ? rear : null, calc: `rear = (${old} + 1) % ${n} = ${rear}` }) });
    } else {
      if (count === 0) {
        frames.push({ line: 3, caption: 'dequeue: count == 0, so print "Underflow".', vars: vars(), state: snap({ flash: true, msg: { ok: false, text: "Underflow on dequeue" } }) });
        continue;
      }
      const old = front;
      x = q[front] as number;
      q[front] = null;
      front = (front + 1) % n;
      count--;
      const wrapped = old === n - 1;
      frames.push({ line: [3, 4, 5], caption: `dequeue: x = q[${old}] = ${x}; front = (${old} + 1) % ${n} = ${front}; count = ${count}. Return ${x}.${wrapped ? ` front wraps from ${n - 1} back to 0.` : ""}`, vars: vars(), state: snap({ gone: old, wrap: wrapped ? front : null, calc: `front = (${old} + 1) % ${n} = ${front}`, msg: { ok: true, text: `dequeue returns ${x}` } }) });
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
      caption="The N slots sit on a ring. rear moves one slot clockwise on every enqueue and front on every dequeue, both with % N, so after the last slot they wrap to slot 0 (ringed in amber). count says how full it is."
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
      predict={{ question: "N = 3: enqueue 1, 2, 3; dequeue; enqueue 4. Which slot does 4 go into?", options: ["Slot 0", "Slot 3", "Overflow"], answer: 0, explain: "rear = (2 + 1) % 3 = 0, so 4 reuses slot 0 freed by the dequeue." }}
      challenges={[
        { kind: "choice", prompt: "Size 5, rear = 4. The next element is stored at index…", options: ["0", "5", "4"], answer: 0, explain: "rear = (4 + 1) % 5 = 0. Index 5 does not exist in an array of size 5.", hint: "Pick the Q4 example and watch rear wrap.", proof: '[data-proof="ring"]' },
        { kind: "choice", prompt: "With a count variable, when is the queue full?", options: ["count == N", "rear == N − 1", "front == rear"], answer: 0, explain: "count tracks the number of elements, so full is count == N and empty is count == 0.", hint: "Try the Overflow example.", proof: '[data-proof="code"]' },
        { kind: "choice", prompt: "N = 3: enqueue 1, 2, 3, dequeue. What does dequeue return, and where is front?", options: ["1, front = 1", "3, front = 2", "1, front = 0"], answer: 0, explain: "x = q[0] = 1; front = (0 + 1) % 3 = 1.", hint: "Step to the dequeue in the Q8 example.", proof: '[data-proof="vars"]' },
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
        frames.push({ line: [0, 1], caption: `‘${c}’ is an opening bracket: push it.`, vars: vars(c), state: snap(i, undefined, stack.map((_, k) => (k === stack.length - 1 ? "look" : undefined))) });
        continue;
      }
      if (stack.length === 0) {
        tones[i] = "bad";
        frames.push({ line: [2, 3], caption: `‘${c}’ but the stack is empty: return false. Not balanced.`, vars: vars(c), state: snap(i, { ok: false, text: "Not balanced" }) });
        return frames;
      }
      const t = stack.pop() as string;
      if (PAIR[c] !== t) {
        tones[i] = "bad";
        frames.push({ line: [2, 4, 5], caption: `At ‘${c}’ the top is ‘${t}’: they do not match, so return false. Not balanced.`, vars: vars(c, [["t", t]]), state: { ...snap(i, { ok: false, text: "Not balanced" }), stack: [...stack, t], stackTones: [...stack.map(() => undefined), "bad"] } });
        return frames;
      }
      tones[i] = "ok";
      const partner = tones.lastIndexOf("look", i);
      if (partner >= 0) tones[partner] = "ok";
      frames.push({ line: [2, 4, 5], caption: `‘${c}’ pops ‘${t}’: they match.`, vars: vars(c, [["t", t]]), state: snap(i) });
    }
    const ok = stack.length === 0;
    frames.push({ line: 6, caption: ok ? "End of the string and the stack is empty: balanced." : `End of the string but the stack still holds ${stack.join(" ")}: not balanced.`, vars: vars("–"), state: snap(tokens.length, { ok, text: ok ? "Balanced" : "Not balanced (stack not empty at the end)" }, stack.map(() => (ok ? undefined : "bad"))) });
    return frames;
  }

  if (mode === "postfix") {
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (!isOp(t)) {
        stack.push(t);
        trail.push(`${t} → ${show(stack)}`);
        frames.push({ line: [0, 1], caption: `${t} is an operand: push it → ${show(stack)}.`, vars: vars(t), state: snap(i) });
      } else {
        if (stack.length < 2) {
          tones[i] = "bad";
          frames.push({ line: [2, 3], caption: `‘${t}’ needs two values but the stack has ${stack.length}: the expression is not valid postfix.`, vars: vars(t), state: snap(i, { ok: false, text: "Not a valid postfix expression" }) });
          return frames;
        }
        const b = Number(stack.pop());
        const a = Number(stack.pop());
        if ((t === "/") && b === 0) {
          tones[i] = "bad";
          frames.push({ line: [2, 3], caption: `‘/’ with b = 0: division by zero is not allowed.`, vars: vars(t, [["a", a], ["b", b]]), state: snap(i, { ok: false, text: "Division by zero" }) });
          return frames;
        }
        const r = t === "+" ? a + b : t === "-" || t === "−" ? a - b : t === "*" || t === "×" ? a * b : a / b;
        const rs = Number.isInteger(r) ? String(r) : String(Math.round(r * 100) / 100);
        stack.push(rs);
        const sym = t === "*" ? "×" : t === "-" ? "−" : t;
        trail.push(`${t} → ${show(stack)}`);
        frames.push({ line: [2, 3, 4], caption: `‘${t}’: b = pop = ${b}, a = pop = ${a}; push ${a} ${sym} ${b} = ${rs} → ${show(stack)}.`, vars: vars(t, [["a", a], ["b", b]]), state: snap(i) });
      }
    }
    if (stack.length !== 1) {
      frames.push({ line: 5, caption: `The tokens are used up but the stack holds ${show(stack)}, not one value: the expression is not valid postfix.`, vars: vars("–"), state: snap(tokens.length, { ok: false, text: "Not a valid postfix expression" }) });
      return frames;
    }
    frames.push({ line: 5, caption: `return pop: the result is ${stack[0]}.`, vars: vars("–"), state: snap(tokens.length, { ok: true, text: `Result ${stack[0]}` }) });
    return frames;
  }

  // infix to postfix
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^[A-Za-z0-9]$/.test(t)) {
      out.push(t);
      frames.push({ line: [0, 1], caption: `${t} is an operand: output it.`, vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    } else if (t === "(") {
      stack.push(t);
      frames.push({ line: [0, 2], caption: "‘(’: push it. It holds back the operators until the matching ‘)’.", vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    } else if (t === ")") {
      const popped: string[] = [];
      while (stack.length && stack[stack.length - 1] !== "(") {
        const o = stack.pop() as string;
        out.push(o);
        popped.push(o);
      }
      stack.pop();
      frames.push({ line: [3, 4, 5], caption: `‘)’: output ${popped.length ? popped.join(" then ") : "nothing"} until ‘(’, then pop the ‘(’.`, vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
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
      frames.push({ line: popped.length ? [6, 7, 8, 9] : [6, 7, 9], caption: `‘${t}’: ${why}`, vars: vars(t, [["output", out.join(" ")]]), state: snap(i) });
    }
  }
  if (stack.length) {
    const popped = [...stack].reverse();
    out.push(...popped);
    stack.length = 0;
    frames.push({ line: 10, caption: `End: pop ${popped.join(" then ")} → ${out.join(" ")}.`, vars: vars("–", [["output", out.join(" ")]]), state: snap(tokens.length, { ok: true, text: out.join(" ") }) });
  } else {
    frames.push({ line: 10, caption: `End: the stack is empty → ${out.join(" ")}.`, vars: vars("–", [["output", out.join(" ")]]), state: snap(tokens.length, { ok: true, text: out.join(" ") }) });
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
      caption="The input is read one token at a time (amber). Brackets: openers are pushed and each closer must match the popped top (green) or fails (red). Postfix: numbers are pushed and an operator pops b then a. Infix: letters go to the output and operators wait on the stack."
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
        { kind: "choice", prompt: "5 3 + 8 2 − * evaluates to…", options: ["48", "16", "64"], answer: 0, explain: "5 + 3 = 8, 8 − 2 = 6, then 8 × 6 = 48.", hint: "Choose Postfix and play the Q7 example.", proof: '[data-proof="trail"]' },
        { kind: "choice", prompt: "A + B * C in postfix is…", options: ["A B C * +", "A B + C *", "A B C + *"], answer: 0, explain: "‘*’ has higher precedence than ‘+’, so * is pushed on top of + and popped first.", hint: "Choose Infix → postfix.", proof: '[data-proof="output"]' },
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
  const frames: Frame<NS>[] = [{ line: 0, caption: "result[i] = −1 for every i; the stack of indexes is empty.", vars: vars("–"), state: snap(null) }];
  for (let i = 0; i < n; i++) {
    while (stack.length && a[stack[stack.length - 1]] > a[i]) {
      const j = stack.pop() as number;
      pops++;
      result[j] = a[i];
      filled.push(j);
      frames.push({ line: [1, 2, 3], caption: `a[${j}] = ${a[j]} > a[${i}] = ${a[i]}: pop ${j} and set result[${j}] = ${a[i]}.`, vars: vars(i), state: snap(i, j) });
    }
    stack.push(i);
    pushes++;
    const top = stack.length > 1 ? stack[stack.length - 2] : null;
    frames.push({ line: [1, 2, 4], caption: top == null ? `i = ${i}: the stack is empty, so push ${i} (a = ${a[i]}). It waits for a smaller value.` : `i = ${i}: a[${top}] = ${a[top]} is not > ${a[i]}, so stop popping and push ${i}.`, vars: vars(i), state: snap(i) });
  }
  frames.push({ line: 5, caption: `End. Indexes left on the stack (${stack.join(", ") || "none"}) keep −1. result = ${show(result.map((v) => (v === -1 ? "−1" : v)))}.`, vars: vars("–"), state: snap(null, null, true) });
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
      caption="i moves left to right (amber). Indexes still waiting for a smaller value sit on the stack (blue). When a smaller value arrives, it pops every larger index on top and becomes their answer (green). Anything left at the end keeps −1."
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
      predict={{ question: "a = [4, 8, 5, 2, 25]. When 5 arrives (i = 2), which index is popped?", options: ["1 (a = 8)", "0 (a = 4)", "None"], answer: 0, explain: "8 > 5, so index 1 gets result 5. 4 is not > 5, so index 0 stays." }}
      challenges={[
        { kind: "choice", prompt: "result for [4, 8, 5, 2, 25] is…", options: ["[2, 5, 2, −1, −1]", "[2, 5, 2, 25, −1]", "[−1, 5, 2, −1, −1]"], answer: 0, explain: "2 answers 4 and 5, 5 answers 8, and 2 and 25 have no smaller value to their right.", hint: "Play to the end and read the result row.", proof: '[data-proof="result"]' },
        { kind: "choice", prompt: "What does the stack store?", options: ["Indexes still waiting for an answer", "The answers", "Values in sorted order"], answer: 0, explain: "It keeps indexes whose next smaller element is not yet known.", hint: "Read the stack frames.", proof: '[data-proof="stack"]' },
        { kind: "choice", prompt: "Why is the method O(n)?", options: ["Each index is pushed and popped at most once", "It sorts the array first", "It checks every pair"], answer: 0, explain: "pushes = n and pops ≤ n, whatever the values.", hint: "Watch the pushes and pops counters.", proof: '[data-proof="vars"]' },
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
    frames.push({ line: -1, caption: "main and maxStack both start empty.", vars: vars("–"), state: snap(null) });
    for (const op of ops) {
      if (op.kind === "add") {
        const x = op.value;
        main.push(x);
        const goes = maxS.length === 0 || x >= maxS[maxS.length - 1];
        const old = maxS[maxS.length - 1];
        if (goes) maxS.push(x);
        frames.push({ line: [0, 1], caption: goes ? `push ${x}: onto main, and ${old == null ? "maxStack is empty" : `${x} ≥ ${old}`}, so onto maxStack too.` : `push ${x}: onto main only, because ${x} < ${old} (the current max).`, vars: vars(x), state: snap(goes ? "both" : "main") });
      } else if (op.kind === "remove") {
        if (!main.length) {
          frames.push({ line: 2, caption: "pop: main is empty, so there is nothing to pop.", vars: vars("–"), state: snap(null, { ok: false, text: "Nothing to pop" }) });
          continue;
        }
        const x = main.pop() as number;
        const same = x === maxS[maxS.length - 1];
        if (same) maxS.pop();
        frames.push({ line: [2, 3, 4], caption: same ? `pop: x = ${x}, which is maxStack.top, so pop maxStack too.` : `pop: x = ${x}, not maxStack.top (${maxS[maxS.length - 1]}), so the max stays ${maxS[maxS.length - 1]}.`, vars: vars(x), state: snap(null) });
      } else {
        if (!maxS.length) {
          frames.push({ line: 5, caption: "getMax: the stack is empty, so there is no maximum.", vars: vars("–"), state: snap(null, { ok: false, text: "Stack empty" }) });
          continue;
        }
        frames.push({ line: 5, caption: `getMax: return maxStack.top = ${maxS[maxS.length - 1]}, in O(1).`, vars: vars("–"), state: snap("max", { ok: true, text: `getMax = ${maxS[maxS.length - 1]}` }) });
      }
    }
    return frames;
  }
  const vars = (x: number | string): [string, string | number][] => [["x", x], ["q1", show(q1)], ["q2", show(q2)], ["moves in last push", work.push]];
  frames.push({ line: -1, caption: "q1 and q2 start empty. The front of q1 will always be the newest element (the top).", vars: vars("–"), state: snap(null) });
  for (const op of ops) {
    if (op.kind === "add") {
      const x = op.value;
      work.push = 0;
      q2.push(x);
      frames.push({ line: 0, caption: `push ${x}: enqueue ${x} into q2 → q2 = ${show(q2)}.`, vars: vars(x), state: snap(null) });
      while (q1.length) {
        const y = q1.shift() as number;
        q2.push(y);
        work.push++;
        frames.push({ line: 1, caption: `Move ${y} from the front of q1 to the rear of q2 → q2 = ${show(q2)}.`, vars: vars(x), state: snap(null) });
      }
      [q1, q2] = [q2, []];
      frames.push({ line: 2, caption: `swap q1 and q2 → q1 = ${show(q1)}, so ${x} is at the front.`, vars: vars(x), state: snap(null) });
    } else {
      if (!q1.length) {
        frames.push({ line: 3, caption: 'pop: q1 is empty, so print "Underflow".', vars: vars("–"), state: snap(null, { ok: false, text: "Underflow" }) });
        continue;
      }
      const x = q1.shift() as number;
      work.pop = 1;
      frames.push({ line: [3, 4], caption: `pop: dequeue(q1) returns ${x}, the last one pushed (LIFO).`, vars: vars(x), state: snap(null, { ok: true, text: `pop → ${x}` }) });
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
      caption={mode === "max" ? "The main stack and the max stack sit side by side. A value goes onto maxStack only if it is ≥ the current max, and leaves it when it leaves main, so getMax just reads maxStack.top." : "Each push puts x in the empty q2, moves all of q1 behind it, then swaps the names. The newest element is always at the front of q1, so pop is a single dequeue."}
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
      predict={{ question: "Max stack: push 3, 7, 5. What is in maxStack?", options: ["[3, 7]", "[3, 7, 5]", "[7]"], answer: 0, explain: "5 < 7, so 5 goes onto main only." }}
      challenges={[
        { kind: "choice", prompt: "push 3, 7, 5; pop; pop. What is getMax now?", options: ["3", "7", "5"], answer: 0, explain: "pop 5 leaves the max at 7; pop 7 also pops maxStack, leaving [3].", hint: "Play the Q15 example to the end.", proof: '[data-proof="maxstack"]' },
        { kind: "choice", prompt: "Why is getMax O(1)?", options: ["It only reads maxStack.top", "It scans main", "It sorts main"], answer: 0, explain: "maxStack always has the current maximum on its top.", hint: "Read the last code line.", proof: '[data-proof="code"]' },
        { kind: "choice", prompt: "Stack using two queues: which operation is O(n)?", options: ["push", "pop", "Both"], answer: 0, explain: "push moves every element of q1 behind the new one; pop is one dequeue.", hint: "Switch to two queues and try 4 pushes.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}
