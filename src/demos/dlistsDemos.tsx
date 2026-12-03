import { useMemo, useState } from "react";
import type { Challenge, PredictSpec } from "./genaiPractice";
import { TryOwn } from "./shared/TryOwn";
import { AlgoDemo, DzArray, DzList, DzModes, DzNode, DzOps, DzResult, DzStack, listCheck, numCheck, toNums, type Frame, type LNode, type LTag, type Tone } from "./daaKit";

/* ----------------------------------------------------------------- shared list state */

type Next = Record<number, number | null>;
type LS = {
  nodes: LNode[];
  next: Next;
  tags: LTag[];
  /** A new node not yet in the list, drawn above it. */
  nb?: { val: number | null; nextText: string } | null;
  result?: { ok: boolean; text: string };
};

const NEW_ID = 100;
const chainOf = (vals: number[]) => ({
  nodes: vals.map((val, i): LNode => ({ id: i, val })),
  next: Object.fromEntries(vals.map((_, i) => [i, i < vals.length - 1 ? i + 1 : null])) as Next,
});
const arrow = (vals: (number | string)[]) => (vals.length ? vals.join(" → ") : "empty");
/** Values in list order, following next from head. */
function walk(nodes: LNode[], next: Next, head: number | null) {
  const out: (number | string)[] = [];
  const seen = new Set<number>();
  let cur = head;
  while (cur != null && !seen.has(cur)) {
    seen.add(cur);
    out.push(nodes.find((node) => node.id === cur)?.val ?? "?");
    cur = next[cur] ?? null;
  }
  return out;
}
const tone = (nodes: LNode[], map: Record<number, Tone | undefined>) => nodes.map((node) => ({ ...node, tone: map[node.id] ?? node.tone }));
const listLimits = { min: 0, max: 99, maxLen: 8 };

/* ================================================================= 1. Node chain: insert and delete */

type Op = "begin" | "after" | "delp" | "dellast";
const OP_CODE: Record<Op, string> = {
  begin: "newNode = create node\nnewNode.data = x\nnewNode.next = head\nhead = newNode",
  after: "cur = head\nfor i = 1 to p-1:\n    if cur == NULL: break\n    cur = cur.next\nif cur == NULL: print \"Invalid position\"; return\nnewNode.data = x\nnewNode.next = cur.next\ncur.next = newNode",
  delp: "if head == NULL or p < 1: return\nif p == 1: head = head.next; return\nprev = head\nfor i = 1 to p-2:\n    if prev.next == NULL: return      // p is beyond the list\n    prev = prev.next\nif prev.next != NULL:\n    prev.next = prev.next.next",
  dellast: "if head == NULL: return\nif head.next == NULL: head = NULL; return\ncur = head\nwhile cur.next.next != NULL:\n    cur = cur.next\ncur.next = NULL",
};
const OP_LABEL: Record<Op, string> = { begin: "Insert at beginning (Q5)", after: "Insert after p (Q9)", delp: "Delete at p (Q6)", dellast: "Delete last (Q7)" };
const OP_DEFAULT: Record<Op, { list: number[]; x: number; p: number }> = {
  begin: { list: [20, 30], x: 10, p: 1 },
  after: { list: [10, 20, 30], x: 25, p: 2 },
  delp: { list: [10, 20, 30, 40], x: 0, p: 3 },
  dellast: { list: [5, 10, 15], x: 0, p: 1 },
};

function opFrames(op: Op, vals: number[], x: number, p: number): Frame<LS>[] {
  const { nodes, next } = chainOf(vals);
  const frames: Frame<LS>[] = [];
  const n = vals.length;
  const headTag = (id: number | null): LTag[] => (id == null ? [] : [{ id, label: "head", tone: "main" }]);
  const vOf = (id: number | null | undefined) => (id == null ? "NULL" : nodes.find((node) => node.id === id)?.val ?? (id === NEW_ID ? x : "?"));

  if (op === "begin") {
    frames.push({ line: 0, caption: "Create a new node. It is not in the list yet.", vars: [["x", x], ["head", vOf(0)], ["newNode", "new"]], state: { nodes, next, tags: headTag(0), nb: { val: null, nextText: "?" } } });
    frames.push({ line: 1, caption: `newNode.data = ${x}.`, vars: [["x", x], ["head", vOf(0)], ["newNode.data", x]], state: { nodes, next, tags: headTag(0), nb: { val: x, nextText: "?" } } });
    frames.push({ line: 2, caption: `newNode.next = head: the new node now points to ${vOf(0)}, the old first node.`, vars: [["x", x], ["head", vOf(0)], ["newNode.next", vOf(0)]], state: { nodes, next, tags: headTag(0), nb: { val: x, nextText: `→ ${vOf(0)}` } } });
    const all: LNode[] = [{ id: NEW_ID, val: x, tone: "ok", enter: true }, ...nodes];
    const nx: Next = { ...next, [NEW_ID]: 0 };
    frames.push({ line: 3, caption: `head = newNode → ${arrow(walk(all, nx, NEW_ID))}. Only two pointers changed, whatever the length: O(1).`, vars: [["x", x], ["head", x], ["newNode.next", vOf(0)]], state: { nodes: all, next: nx, tags: headTag(NEW_ID), result: { ok: true, text: arrow(walk(all, nx, NEW_ID)) } } });
    return frames;
  }

  if (op === "after") {
    let cur: number | null = 0;
    frames.push({ line: 0, caption: `cur = head (${vOf(0)}).`, vars: [["p", p], ["x", x], ["i", "–"], ["cur", vOf(cur)]], state: { nodes, next, tags: [...headTag(0), { id: 0, label: "cur" }] } });
    for (let i = 1; i <= p - 1; i++) {
      if (cur == null) {
        frames.push({ line: [1, 2], caption: `i = ${i}: cur is NULL, so break.`, vars: [["p", p], ["x", x], ["i", i], ["cur", "NULL"]], state: { nodes, next, tags: headTag(0) } });
        break;
      }
      const from = cur;
      cur = next[cur] ?? null;
      frames.push({ line: [1, 3], caption: `i = ${i}: cur = cur.next → ${cur == null ? "NULL (we walked past the end)" : vOf(cur)} (from ${vOf(from)}).`, vars: [["p", p], ["x", x], ["i", i], ["cur", vOf(cur)]], state: { nodes, next, tags: [...headTag(0), ...(cur == null ? [] : [{ id: cur, label: "cur" }])] } });
    }
    if (cur == null) {
      frames.push({ line: 4, caption: `cur is NULL: the list has only ${n} nodes, so print "Invalid position" and stop.`, vars: [["p", p], ["x", x], ["i", "–"], ["cur", "NULL"]], state: { nodes, next, tags: headTag(0), result: { ok: false, text: "Invalid position" } } });
      return frames;
    }
    const c = cur;
    const tags: LTag[] = [...headTag(0), { id: c, label: "cur" }];
    const marked = tone(nodes, { [c]: "look" });
    frames.push({ line: [4, 5], caption: `cur is node ${vOf(c)} (position ${p}). newNode.data = ${x}.`, vars: [["p", p], ["x", x], ["cur", vOf(c)], ["newNode.data", x]], state: { nodes: marked, next, tags, nb: { val: x, nextText: "?" } } });
    frames.push({ line: 6, caption: `newNode.next = cur.next: ${x} points to ${vOf(next[c])} first, so the rest of the list is not lost.`, vars: [["p", p], ["x", x], ["cur", vOf(c)], ["newNode.next", vOf(next[c])]], state: { nodes: marked, next, tags, nb: { val: x, nextText: `→ ${vOf(next[c])}` } } });
    const at = nodes.findIndex((node) => node.id === c);
    const all: LNode[] = [...marked.slice(0, at + 1), { id: NEW_ID, val: x, tone: "ok", enter: true }, ...marked.slice(at + 1)];
    const nx: Next = { ...next, [c]: NEW_ID, [NEW_ID]: next[c] };
    frames.push({ line: 7, caption: `cur.next = newNode: ${vOf(c)} now points to ${x} → ${arrow(walk(all, nx, 0))}.`, vars: [["p", p], ["x", x], ["cur", vOf(c)], ["cur.next", x]], state: { nodes: all, next: nx, tags, result: { ok: true, text: arrow(walk(all, nx, 0)) } } });
    return frames;
  }

  if (op === "delp") {
    if (n === 0 || p < 1) {
      frames.push({ line: 0, caption: "Nothing to delete.", vars: [["p", p]], state: { nodes, next, tags: headTag(n ? 0 : null), result: { ok: false, text: "nothing deleted" } } });
      return frames;
    }
    frames.push({ line: 0, caption: `head is not NULL and p = ${p} ≥ 1.`, vars: [["p", p], ["prev", "–"], ["i", "–"]], state: { nodes, next, tags: headTag(0) } });
    if (p === 1) {
      frames.push({ line: 1, caption: `p = 1: head = head.next, so head moves to ${vOf(next[0])}. Node ${vOf(0)} is unlinked.`, vars: [["p", p], ["prev", "–"], ["head", vOf(next[0])]], state: { nodes: nodes.map((node) => (node.id === 0 ? { ...node, tone: "bad", leave: true } : node)), next, tags: headTag(next[0]) } });
      const rest = nodes.slice(1);
      frames.push({ line: 1, caption: `Removed → ${arrow(rest.map((node) => node.val))}.`, vars: [["p", p], ["prev", "–"], ["head", vOf(next[0])]], state: { nodes: rest, next, tags: headTag(next[0]), result: { ok: true, text: arrow(rest.map((node) => node.val)) } } });
      return frames;
    }
    let prev = 0;
    frames.push({ line: 2, caption: `prev = head (${vOf(0)}).`, vars: [["p", p], ["prev", vOf(prev)], ["i", "–"]], state: { nodes, next, tags: [...headTag(0), { id: prev, label: "prev" }] } });
    for (let i = 1; i <= p - 2; i++) {
      if (next[prev] == null) {
        frames.push({ line: [3, 4], caption: `i = ${i}: prev.next is NULL: p is beyond the list, so return.`, vars: [["p", p], ["prev", vOf(prev)], ["i", i]], state: { nodes, next, tags: [...headTag(0), { id: prev, label: "prev" }], result: { ok: false, text: "p is beyond the list" } } });
        return frames;
      }
      prev = next[prev] as number;
      frames.push({ line: [3, 5], caption: `i = ${i}: prev = prev.next → ${vOf(prev)}.`, vars: [["p", p], ["prev", vOf(prev)], ["i", i]], state: { nodes, next, tags: [...headTag(0), { id: prev, label: "prev" }] } });
    }
    const victim = next[prev];
    if (victim == null) {
      frames.push({ line: 6, caption: "prev.next is NULL: there is no node at position p, so nothing changes.", vars: [["p", p], ["prev", vOf(prev)], ["prev.next", "NULL"]], state: { nodes, next, tags: [...headTag(0), { id: prev, label: "prev" }], result: { ok: false, text: "nothing deleted" } } });
      return frames;
    }
    const after = next[victim] ?? null;
    const nx: Next = { ...next, [prev]: after };
    frames.push({ line: [6, 7], caption: `prev stops at ${vOf(prev)}. prev.next = prev.next.next: ${vOf(prev)} now skips ${vOf(victim)} and points to ${vOf(after)}.`, vars: [["p", p], ["prev", vOf(prev)], ["prev.next", vOf(after)]], state: { nodes: tone(nodes, { [prev]: "look", [victim]: "bad" }).map((node) => (node.id === victim ? { ...node, leave: true } : node)), next: nx, tags: [...headTag(0), { id: prev, label: "prev" }] } });
    const rest = tone(nodes.filter((node) => node.id !== victim), { [prev]: "look" });
    frames.push({ line: 7, caption: `Node ${vOf(victim)} is no longer reachable from head → ${arrow(walk(rest, nx, 0))}.`, vars: [["p", p], ["prev", vOf(prev)], ["prev.next", vOf(after)]], state: { nodes: rest, next: nx, tags: [...headTag(0), { id: prev, label: "prev" }], result: { ok: true, text: arrow(walk(rest, nx, 0)) } } });
    return frames;
  }

  // dellast
  frames.push({ line: 0, caption: "head is not NULL.", vars: [["cur", "–"], ["cur.next", "–"]], state: { nodes, next, tags: headTag(0) } });
  if (n === 1) {
    frames.push({ line: 1, caption: "Only one node: head = NULL, so the list becomes empty.", vars: [["cur", "–"], ["head", "NULL"]], state: { nodes: tone(nodes, { 0: "bad" }).map((node) => ({ ...node, leave: true })), next, tags: [] } });
    frames.push({ line: 1, caption: "The list is now empty.", vars: [["cur", "–"], ["head", "NULL"]], state: { nodes: [], next, tags: [], result: { ok: true, text: "empty list" } } });
    return frames;
  }
  frames.push({ line: 1, caption: "head.next is not NULL, so there are at least two nodes.", vars: [["cur", "–"], ["cur.next", "–"]], state: { nodes, next, tags: headTag(0) } });
  let cur = 0;
  frames.push({ line: 2, caption: `cur = head (${vOf(0)}).`, vars: [["cur", vOf(cur)], ["cur.next.next", vOf(next[next[cur] as number])]], state: { nodes, next, tags: [...headTag(0), { id: cur, label: "cur" }] } });
  while (next[next[cur] as number] != null) {
    cur = next[cur] as number;
    frames.push({ line: [3, 4], caption: `cur.next.next is not NULL, so cur = cur.next → ${vOf(cur)}.`, vars: [["cur", vOf(cur)], ["cur.next.next", vOf(next[next[cur] as number])]], state: { nodes, next, tags: [...headTag(0), { id: cur, label: "cur" }] } });
  }
  const last = next[cur] as number;
  frames.push({ line: 3, caption: `${vOf(cur)}.next.next is NULL, so cur stops at ${vOf(cur)}, the second-last node.`, vars: [["cur", vOf(cur)], ["cur.next.next", "NULL"]], state: { nodes: tone(nodes, { [cur]: "look" }), next, tags: [...headTag(0), { id: cur, label: "cur" }] } });
  const nx: Next = { ...next, [cur]: null };
  frames.push({ line: 5, caption: `cur.next = NULL: ${vOf(cur)} no longer points to ${vOf(last)}.`, vars: [["cur", vOf(cur)], ["cur.next", "NULL"]], state: { nodes: tone(nodes, { [cur]: "look", [last]: "bad" }).map((node) => (node.id === last ? { ...node, leave: true } : node)), next: nx, tags: [...headTag(0), { id: cur, label: "cur" }] } });
  const rest = tone(nodes.filter((node) => node.id !== last), { [cur]: "look" });
  frames.push({ line: 5, caption: `Last node removed → ${arrow(walk(rest, nx, 0))}.`, vars: [["cur", vOf(cur)], ["cur.next", "NULL"]], state: { nodes: rest, next: nx, tags: [...headTag(0), { id: cur, label: "cur" }], result: { ok: true, text: arrow(walk(rest, nx, 0)) } } });
  return frames;
}

function ListOpsDemo({
  conceptId,
  ops,
  title,
  caption,
  predict,
  challenges,
  compare = false,
}: {
  conceptId: string;
  ops: Op[];
  title: string;
  caption: string;
  predict?: PredictSpec;
  challenges: Challenge[];
  compare?: boolean;
}) {
  const [op, setOp] = useState<Op>(ops[0]);
  const [list, setList] = useState(OP_DEFAULT[ops[0]].list);
  const [x, setX] = useState(OP_DEFAULT[ops[0]].x);
  const [p, setP] = useState(OP_DEFAULT[ops[0]].p);
  const [reach, setReach] = useState(2);
  const frames = useMemo(() => opFrames(op, list, x, p), [op, list, x, p]);
  const choose = (next: Op) => {
    setOp(next);
    setList(OP_DEFAULT[next].list);
    setX(OP_DEFAULT[next].x);
    setP(OP_DEFAULT[next].p);
  };
  const d = OP_DEFAULT[op];
  const isDefault = list.join() === d.list.join() && x === d.x && p === d.p;
  const needsX = op === "begin" || op === "after";
  const needsP = op === "after" || op === "delp";
  const ri = Math.min(reach, list.length - 1);

  return (
    <AlgoDemo
      topicId="dlists"
      conceptId={conceptId}
      title={title}
      caption={caption}
      code={OP_CODE[op]}
      codeLabel={`Pseudocode (${OP_LABEL[op].replace(/.*\((Q\d+)\)/, "$1")})`}
      frames={frames}
      runKey={`${op}|${list.join()}|${x}|${p}`}
      isDefault={isDefault}
      headline={`${OP_LABEL[op].replace(/ \(Q\d+\)/, "")}: ${arrow(list)}${needsX ? `, x = ${x}` : ""}${needsP ? `, p = ${p}` : ""}`}
      render={(f, index, all) => {
        const s = f.state;
        const done = index === all.length - 1;
        // Array version for the comparison: every element shifts one place right to make room at index 0.
        const shifted = done && op === "begin";
        return (
          <>
            {s.nb ? (
              <div className="dz-newnode" data-proof="newnode">
                <span>newNode</span>
                <DzNode val={s.nb.val} nextText={s.nb.nextText} tone="look" enter />
              </div>
            ) : null}
            <DzList name="linked list" proof="list" label={`Linked list ${arrow(walk(s.nodes, s.next, s.tags.find((t) => t.label === "head")?.id ?? null))}`} nodes={s.nodes} next={s.next} tags={s.tags} />
            {s.result ? s.result.ok ? <DzResult>result: <b>{s.result.text}</b></DzResult> : <DzResult state="bad"><b>{s.result.text}</b></DzResult> : null}
            {compare ? (
              <>
                <DzArray
                  name="the same values in an array"
                  proof="array"
                  label="Array version"
                  values={shifted ? [x, ...list] : [...list, null]}
                  tones={(shifted ? [x, ...list] : [...list, null]).map((_, i): Tone | undefined => (shifted ? (i === 0 ? "ok" : "alt") : i === list.length ? "faint" : undefined))}
                  notes={shifted ? [undefined, ...list.map(() => "→")] : []}
                />
                <DzOps
                  title="Insert at the beginning: work done"
                  items={[
                    { label: "Array", value: list.length, tone: "bad", note: `every one of the ${list.length} elements shifts one place: O(n)` },
                    { label: "Linked list", value: 2, tone: "ok", note: "newNode.next = head; head = newNode: O(1)" },
                  ]}
                />
                <div className="dz-box" data-proof="access">
                  <p className="dz-label">Reach the item at index i (0-based)</p>
                  <label className="dz-slider">
                    <span>i</span>
                    <input type="range" min={0} max={list.length - 1} value={ri} onChange={(e) => setReach(Number(e.target.value))} aria-label="Index i" />
                    <b>{ri}</b>
                  </label>
                  <DzOps
                    proof="access-ops"
                    title={`Value ${list[ri]}`}
                    items={[
                      { label: "Array a[i]", value: 1, tone: "ok", note: "direct access: O(1)" },
                      { label: "Linked list", value: ri + 1, tone: "bad", note: `start at head and visit ${ri + 1} node${ri ? "s" : ""}: O(n)` },
                    ]}
                  />
                </div>
              </>
            ) : null}
          </>
        );
      }}
      controls={
        <>
          {ops.length > 1 ? <DzModes label="Operation" value={op} onChange={choose} options={ops.map((value) => ({ value, label: OP_LABEL[value] }))} /> : null}
          <TryOwn label="Your list (1 to 8 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={listCheck({ ...listLimits, minLen: 1, sample: d.list.join(", ") })} examples={[{ value: d.list.join(", ") }]} />
          {needsX ? <TryOwn label="New value x (0 to 99)" value={String(x)} onValue={(t) => setX(Number(t))} check={numCheck(0, 99, "x")} maxLength={2} inputMode="numeric" /> : null}
          {needsP ? <TryOwn label="Position p (1-based, 1 to 10)" value={String(p)} onValue={(t) => setP(Number(t))} check={numCheck(1, 10, "p")} maxLength={2} inputMode="numeric" /> : null}
        </>
      }
      predict={predict}
      challenges={challenges}
    />
  );
}

export function NodeDemo() {
  return (
    <ListOpsDemo
      conceptId="daa-l-node"
      ops={["begin", "after"]}
      title="Node chain: [data | next] boxes joined by arrows"
      caption="Each box is one node: the data, then the next pointer. head names the first node and the last one points to NULL. Insert a node and watch which arrows change."
      predict={{ question: "In head → [10 | •] → [20 | •] → [30 | NULL], what does the last node point to?", options: ["NULL", "head", "20"], answer: 0, explain: "The last node's next is NULL; that is how a traversal knows the list has ended." }}
      challenges={[
        { kind: "choice", prompt: "What does each node of a singly linked list contain?", options: ["Data and a next pointer", "Only data", "Data, next and previous pointers"], answer: 0, explain: "Each node has data and a next pointer; a singly linked list has no previous pointer.", hint: "Look at the two parts of each box.", proof: '[data-proof="list"]' },
        { kind: "choice", prompt: "Which node is the head?", options: ["The first node", "The last node", "The largest value"], answer: 0, explain: "head points to the first node; the walk starts there.", hint: "Find the teal head tag.", proof: '[data-proof="list"]' },
        { kind: "choice", prompt: "After inserting 10 at the beginning of 20 → 30, the list is…", options: ["10 → 20 → 30", "20 → 30 → 10", "20 → 10 → 30"], answer: 0, explain: "newNode(10).next = 20 and head = 10.", hint: "Play the Insert at beginning operation to the end.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

export function ArrayVsListDemo() {
  return (
    <ListOpsDemo
      conceptId="daa-l-array"
      ops={["begin"]}
      compare
      title="Array vs linked list: insert at the front, reach the i-th item"
      caption="Insert 10 at the beginning: the linked list changes two pointers, while an array must shift every element one place right. Then drag i: an array jumps straight to a[i], but a list must walk from the head."
      predict={{ question: "Inserting 10 at the front of a 2-element array moves how many elements?", options: ["2 (both shift right)", "0", "1"], answer: 0, explain: "Every element shifts one place to make room at index 0: O(n). The list only changes 2 pointers." }}
      challenges={[
        { kind: "choice", prompt: "Inserting at the beginning costs…", options: ["O(1) in a linked list, O(n) in an array", "O(n) in a linked list, O(1) in an array", "O(1) in both"], answer: 0, explain: "The array shifts its elements; the list changes newNode.next and head.", hint: "Compare the bars after the last step.", proof: '[data-proof="ops"]' },
        { kind: "choice", prompt: "Reaching the i-th item costs…", options: ["O(1) in an array, O(n) in a linked list", "O(n) in both"], answer: 0, explain: "a[i] is direct; a list must be traversed from the head.", hint: "Drag i and watch the second counter.", proof: '[data-proof="access-ops"]' },
        { kind: "choice", prompt: "Where are linked list nodes stored?", options: ["Anywhere in memory, joined by pointers", "In one continuous block"], answer: 0, explain: "Only an array needs one continuous block.", hint: "Think about what the arrows are for.", proof: '[data-proof="list"]' },
      ]}
    />
  );
}

export function InsertDemo() {
  return (
    <ListOpsDemo
      conceptId="daa-l-insert"
      ops={["begin", "after"]}
      title="Insertion: the new node drops in, arrows redirect"
      caption="The new node is built above the list. Its next pointer is set first, then the arrow into it (head, or cur.next) is redirected. At the beginning no walk is needed; after position p, cur walks there first."
      predict={{ question: "Insert 25 after position 2 in 10 → 20 → 30. Which pointer is set first?", options: ["newNode.next = cur.next (25 → 30)", "cur.next = newNode (20 → 25)"], answer: 0, explain: "If 20.next changed first, the link to 30 would be lost. So 25.next = 30, then 20.next = 25." }}
      challenges={[
        { kind: "choice", prompt: "Inserting a node at the beginning of a singly linked list is…", options: ["O(1)", "O(n)", "O(log n)"], answer: 0, explain: "Only two pointers change (newNode.next = head; head = newNode). O(n) is inserting at the end without a tail pointer.", hint: "Count the steps of Insert at beginning.", proof: '[data-proof="code"]' },
        { kind: "choice", prompt: "Insert 25 after position 2 in 10 → 20 → 30. Result?", options: ["10 → 20 → 25 → 30", "10 → 25 → 20 → 30", "25 → 10 → 20 → 30"], answer: 0, explain: "cur = 20; 25.next = 30; 20.next = 25.", hint: "Choose Insert after p and play it.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Insert after p = 5 in 10 → 20 → 30. What happens?", options: ["\"Invalid position\"", "25 goes at the end", "25 goes at the front"], answer: 0, explain: "cur walks past the last node to NULL, so the algorithm prints Invalid position.", hint: "Type 5 as p.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

export function DeleteDemo() {
  return (
    <ListOpsDemo
      conceptId="daa-l-delete"
      ops={["delp", "dellast"]}
      title="Deletion: link past the node, and it fades away"
      caption="prev (or cur) walks to the node just before the one to remove. Its arrow is redirected past that node (↷), the removed node turns red, and on the next step it is gone."
      predict={{ question: "Delete position 3 from 10 → 20 → 30 → 40. Where does prev stop?", options: ["At 20", "At 30", "At 10"], answer: 0, explain: "prev stops one node before position 3, at 20; then 20.next = 40." }}
      challenges={[
        { kind: "choice", prompt: "Delete p = 3 from 10 → 20 → 30 → 40. Result?", options: ["10 → 20 → 40", "10 → 30 → 40", "10 → 20 → 30"], answer: 0, explain: "prev stops at 20; 20.next = 40.", hint: "Play Delete at p to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Delete the last node of 5 → 10 → 15: where does cur stop?", options: ["At 10, because 10.next.next is NULL", "At 15", "At 5"], answer: 0, explain: "The loop runs while cur.next.next != NULL, so cur stops at the second-last node, 10.", hint: "Choose Delete last and step through.", proof: '[data-proof="list"]' },
        { kind: "choice", prompt: "Why is p = 1 a special case?", options: ["It changes the head", "It needs a loop", "It is not allowed"], answer: 0, explain: "There is no node before position 1, so head = head.next.", hint: "Type 1 as p in Delete at p.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}

/* ================================================================= 2. Traversal: search, count, print in reverse */

type TMode = "search" | "count" | "print";
const T_CODE: Record<TMode, string> = {
  search: "pos = 1; cur = head\nwhile cur != NULL:\n    if cur.data == x: return pos\n    pos = pos + 1\n    cur = cur.next\nreturn -1",
  count: "count = 0; cur = head\nwhile cur != NULL:\n    if cur.data == x: count = count + 1\n    cur = cur.next\nreturn count",
  print: "printReverse(node):\n    if node == NULL: return\n    printReverse(node.next)\n    print node.data",
};
const T_DEFAULT: Record<TMode, { list: number[]; x: number }> = { search: { list: [8, 3, 6, 2], x: 6 }, count: { list: [4, 7, 4, 1, 4], x: 4 }, print: { list: [1, 2, 3], x: 0 } };

type TS = { cur: number | null; hits: number[]; stack: string[]; out: number[]; result?: { ok: boolean; text: string } };

function traverseFrames(mode: TMode, vals: number[], x: number): Frame<TS>[] {
  const frames: Frame<TS>[] = [];
  const n = vals.length;
  if (mode === "search") {
    frames.push({ line: 0, caption: `pos = 1; cur = head (${vals[0]}).`, vars: [["x", x], ["pos", 1], ["cur", vals[0]]], state: { cur: 0, hits: [], stack: [], out: [] } });
    for (let i = 0; i < n; i++) {
      if (vals[i] === x) {
        frames.push({ line: [1, 2], caption: `cur.data = ${vals[i]} = x: return pos = ${i + 1}.`, vars: [["x", x], ["pos", i + 1], ["cur", vals[i]]], state: { cur: i, hits: [i], stack: [], out: [], result: { ok: true, text: `returns ${i + 1}` } } });
        return frames;
      }
      frames.push({ line: [1, 2, 3, 4], caption: `cur.data = ${vals[i]} ≠ ${x}: pos = ${i + 2}, cur = ${i + 1 < n ? vals[i + 1] : "NULL"}.`, vars: [["x", x], ["pos", i + 2], ["cur", i + 1 < n ? vals[i + 1] : "NULL"]], state: { cur: i + 1 < n ? i + 1 : null, hits: [], stack: [], out: [] } });
    }
    frames.push({ line: [1, 5], caption: `cur is NULL: ${x} is not in the list, so return −1.`, vars: [["x", x], ["pos", n + 1], ["cur", "NULL"]], state: { cur: null, hits: [], stack: [], out: [], result: { ok: false, text: "returns −1" } } });
    return frames;
  }
  if (mode === "count") {
    let count = 0;
    const hits: number[] = [];
    frames.push({ line: 0, caption: `count = 0; cur = head (${vals[0]}).`, vars: [["x", x], ["count", 0], ["cur", vals[0]]], state: { cur: 0, hits: [], stack: [], out: [] } });
    for (let i = 0; i < n; i++) {
      const match = vals[i] === x;
      if (match) {
        count++;
        hits.push(i);
      }
      frames.push({ line: [1, 2, 3], caption: match ? `cur.data = ${vals[i]} = x: count = ${count}. Move on.` : `cur.data = ${vals[i]} ≠ ${x}: count stays ${count}. Move on.`, vars: [["x", x], ["count", count], ["cur", vals[i]]], state: { cur: i, hits: [...hits], stack: [], out: [] } });
    }
    frames.push({ line: [1, 4], caption: `cur is NULL: return count = ${count}.`, vars: [["x", x], ["count", count], ["cur", "NULL"]], state: { cur: null, hits: [...hits], stack: [], out: [], result: { ok: true, text: `returns ${count}` } } });
    return frames;
  }
  // print in reverse
  const calls = (k: number) => vals.slice(0, k).map((v) => `printReverse(${v})`);
  for (let i = 0; i < n; i++) {
    frames.push({ line: [0, 1, 2], caption: `printReverse(${vals[i]}): not NULL, so first call printReverse(${i + 1 < n ? vals[i + 1] : "NULL"}).`, vars: [["node", vals[i]], ["depth", i + 1], ["printed", "–"]], state: { cur: i, hits: [], stack: calls(i + 1), out: [] } });
  }
  frames.push({ line: [0, 1], caption: "printReverse(NULL): node == NULL, so return. Now the calls finish one by one.", vars: [["node", "NULL"], ["depth", n + 1], ["printed", "–"]], state: { cur: null, hits: [], stack: [...calls(n), "printReverse(NULL)"], out: [] } });
  const out: number[] = [];
  for (let i = n - 1; i >= 0; i--) {
    out.push(vals[i]);
    frames.push({ line: 3, caption: `Back in printReverse(${vals[i]}): print ${vals[i]}. Printed so far: ${out.join(" ")}.`, vars: [["node", vals[i]], ["depth", i + 1], ["printed", out.join(" ")]], state: { cur: i, hits: [...Array(n).keys()].filter((k) => k >= i), stack: calls(i + 1), out: [...out] } });
  }
  frames.push({ line: -1, caption: `All calls returned. Printed ${out.join(" ")}, and the list is still ${arrow(vals)}: no link changed.`, vars: [["node", "–"], ["depth", 0], ["printed", out.join(" ")]], state: { cur: null, hits: [], stack: [], out: [...out], result: { ok: true, text: `prints ${out.join(" ")}` } } });
  return frames;
}

export function TraverseDemo() {
  const [mode, setMode] = useState<TMode>("search");
  const [list, setList] = useState(T_DEFAULT.search.list);
  const [x, setX] = useState(T_DEFAULT.search.x);
  const frames = useMemo(() => traverseFrames(mode, list, x), [mode, list, x]);
  const choose = (m: TMode) => {
    setMode(m);
    setList(T_DEFAULT[m].list);
    setX(T_DEFAULT[m].x);
  };
  const { nodes, next } = chainOf(list);
  const isDefault = list.join() === T_DEFAULT[mode].list.join() && (mode === "print" || x === T_DEFAULT[mode].x);

  return (
    <AlgoDemo
      topicId="dlists"
      conceptId="daa-l-traverse"
      title="Traversal: walk from head to NULL"
      caption="cur walks node by node from the head. Search stops when it finds x; count visits every node; print in reverse grows a call stack all the way to NULL, then prints on the way back while the list stays unchanged."
      code={T_CODE[mode]}
      codeLabel={mode === "search" ? "Pseudocode (Q14)" : mode === "count" ? "Pseudocode (Q12)" : "Pseudocode (Q15)"}
      frames={frames}
      runKey={`${mode}|${list.join()}|${x}`}
      isDefault={isDefault}
      headline={`${arrow(list)}${mode === "print" ? "" : `, x = ${x}`}`}
      render={(f) => {
        const s = f.state;
        const map: Record<number, Tone | undefined> = {};
        s.hits.forEach((i) => (map[i] = "ok"));
        if (s.cur != null && map[s.cur] == null) map[s.cur] = "look";
        return (
          <>
            <DzList name="list" proof="list" label={`List ${arrow(list)}`} nodes={tone(nodes, map)} next={next} tags={[{ id: 0, label: "head", tone: "main" }, ...(s.cur != null ? [{ id: s.cur, label: mode === "print" ? "node" : "cur" }] : [])]} />
            {mode === "print" ? (
              <div className="dz-two">
                <DzStack label={`Call stack, ${s.stack.length} calls`} items={s.stack.map((text, i) => ({ text, tone: i === s.stack.length - 1 ? "look" : undefined }))} />
                <div className="dz-box is-main" data-proof="output">
                  <p className="dz-label">Output</p>
                  <p className="dz-big">{s.out.length ? s.out.join(" ") : "…"}</p>
                  <p className="dz-note-line">Links unchanged: {arrow(list)} ✔</p>
                </div>
              </div>
            ) : null}
            {s.result ? s.result.ok ? <DzResult>{s.result.text}</DzResult> : <DzResult state="bad">{s.result.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Traversal" value={mode} onChange={choose} options={[{ value: "search", label: "Search (Q14)" }, { value: "count", label: "Count x (Q12)" }, { value: "print", label: "Print in reverse (Q15)" }]} />
          <TryOwn label="Your list (1 to 8 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={listCheck({ ...listLimits, minLen: 1, sample: T_DEFAULT[mode].list.join(", ") })} examples={[{ value: T_DEFAULT[mode].list.join(", ") }]} />
          {mode !== "print" ? <TryOwn label="Value x (0 to 99)" value={String(x)} onValue={(t) => setX(Number(t))} check={numCheck(0, 99, "x")} maxLength={2} inputMode="numeric" examples={mode === "search" ? [{ value: "6", label: "x = 6" }, { value: "9", label: "x = 9" }] : [{ value: "4", label: "x = 4" }]} /> : null}
        </>
      }
      predict={{ question: "Search 8 → 3 → 6 → 2 for x = 6. What is returned?", options: ["3", "2", "6"], answer: 0, explain: "Positions are 1-based: 8 is 1, 3 is 2, 6 is 3." }}
      challenges={[
        { kind: "choice", prompt: "Search 8 → 3 → 6 → 2 for x = 9. Returns…", options: ["−1", "4", "0"], answer: 0, explain: "cur reaches NULL without finding 9, so it returns −1.", hint: "Pick the x = 9 chip.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Count x = 4 in 4 → 7 → 4 → 1 → 4. Returns…", options: ["3", "2", "5"], answer: 0, explain: "Nodes 4 (count 1), 7, 4 (count 2), 1, 4 (count 3).", hint: "Switch to Count x.", proof: '[data-proof="list"]' },
        { kind: "choice", prompt: "printReverse on 1 → 2 → 3 prints… and the list becomes…", options: ["3 2 1, and the list stays 1 → 2 → 3", "3 2 1, and the list becomes 3 → 2 → 1", "1 2 3, unchanged"], answer: 0, explain: "It prints on the way back from NULL; the call stack remembers the nodes, so no link changes.", hint: "Switch to Print in reverse and watch the call stack.", proof: '[data-proof="output"]' },
      ]}
    />
  );
}

/* ================================================================= 3. Reverse */

const REV_CODE = "prev = NULL; cur = head\nwhile cur != NULL:\n    nxt = cur.next\n    cur.next = prev\n    prev = cur\n    cur = nxt\nhead = prev";
type RS = { next: Next; prev: number | null; cur: number | null; nxt: number | null | undefined; head: number };

function reverseFrames(vals: number[]): Frame<RS>[] {
  const { next } = chainOf(vals);
  const nx: Next = { ...next };
  const v = (id: number | null | undefined) => (id == null ? "NULL" : vals[id]);
  let prev: number | null = null;
  let cur: number | null = 0;
  let nxt: number | null | undefined;
  const vars = (): [string, string | number][] => [["prev", v(prev)], ["cur", v(cur)], ["nxt", nxt === undefined ? "–" : v(nxt)]];
  const frames: Frame<RS>[] = [{ line: 0, caption: `prev = NULL; cur = head (${vals[0]}).`, vars: vars(), state: { next: { ...nx }, prev, cur, nxt, head: 0 } }];
  while (cur != null) {
    nxt = nx[cur];
    frames.push({ line: [1, 2], caption: `nxt = cur.next = ${v(nxt)}: save the rest of the list first.`, vars: vars(), state: { next: { ...nx }, prev, cur, nxt, head: 0 } });
    nx[cur] = prev;
    frames.push({ line: 3, caption: `cur.next = prev: ${vals[cur]} now points back to ${v(prev)}. The arrow flips.`, vars: vars(), state: { next: { ...nx }, prev, cur, nxt, head: 0 } });
    prev = cur;
    frames.push({ line: 4, caption: `prev = cur = ${vals[cur]}.`, vars: vars(), state: { next: { ...nx }, prev, cur, nxt, head: 0 } });
    cur = nxt ?? null;
    frames.push({ line: 5, caption: `cur = nxt = ${v(cur)}.${cur == null ? " cur is NULL, so the loop ends." : ""}`, vars: vars(), state: { next: { ...nx }, prev, cur, nxt, head: 0 } });
  }
  frames.push({ line: 6, caption: `head = prev = ${v(prev)} → ${[...vals].reverse().join(" → ")}.`, vars: vars(), state: { next: { ...nx }, prev, cur, nxt, head: prev as number } });
  return frames;
}

export function ReverseDemo() {
  const [list, setList] = useState([1, 2, 3]);
  const frames = useMemo(() => reverseFrames(list), [list]);
  const { nodes } = chainOf(list);
  return (
    <AlgoDemo
      topicId="dlists"
      conceptId="daa-l-reverse"
      title="Reverse: prev, cur and nxt flip every arrow"
      caption="The boxes stay where they are; only the arrows change. nxt saves the rest of the list, cur.next flips to point back at prev, and then prev and cur both move one step. At the end head = prev."
      code={REV_CODE}
      codeLabel="Pseudocode (Q8)"
      frames={frames}
      runKey={list.join()}
      isDefault={list.join() === "1,2,3"}
      headline={`head → ${arrow(list)}`}
      render={(f, index, all) => {
        const s = f.state;
        const done = index === all.length - 1;
        const tags: LTag[] = [{ id: s.head, label: "head", tone: "main" }];
        if (s.prev != null) tags.push({ id: s.prev, label: "prev", tone: "alt2" });
        if (s.cur != null) tags.push({ id: s.cur, label: "cur", tone: "look" });
        if (s.nxt != null) tags.push({ id: s.nxt, label: "nxt", tone: "alt" });
        const flipped: Record<number, Tone | undefined> = {};
        list.forEach((_, i) => {
          if (s.next[i] !== (i < list.length - 1 ? i + 1 : null) || (s.prev != null && i <= s.prev)) flipped[i] = "ok";
        });
        return (
          <>
            <DzList name="list" proof="list" nullLeft label={`List, ${done ? `reversed: ${[...list].reverse().join(" → ")}` : "being reversed"}`} nodes={tone(nodes, flipped)} next={s.next} tags={tags} />
            <p className="dz-note-line">Green = its arrow already points backwards. {s.cur == null ? "cur = NULL." : ""}</p>
            {done ? <DzResult>head = {list[s.head]} → <b>{[...list].reverse().join(" → ")}</b></DzResult> : null}
          </>
        );
      }}
      controls={<TryOwn label="Your list (2 to 8 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={listCheck({ ...listLimits, minLen: 2, sample: "1, 2, 3" })} examples={[{ value: "1, 2, 3" }, { value: "10, 20, 30, 40" }]} />}
      predict={{ question: "Why is nxt = cur.next saved before cur.next = prev?", options: ["Otherwise the rest of the list is lost", "To count the nodes", "It is not needed"], answer: 0, explain: "Once cur.next points back, the only way to reach the next node is the saved nxt." }}
      challenges={[
        { kind: "choice", prompt: "Reversing 1 → 2 → 3 gives…", options: ["3 → 2 → 1, head = 3", "1 → 2 → 3, head = 3", "3 → 2 → 1, head = 1"], answer: 0, explain: "After the loop 3 → 2 → 1 and head = prev = 3.", hint: "Play to the last step.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "When the loop ends, which pointer is the new head?", options: ["prev", "cur", "nxt"], answer: 0, explain: "cur is NULL at the end; prev is the last node visited, the new first node.", hint: "Look at the code's last line.", proof: '[data-proof="code"]' },
        { kind: "choice", prompt: "Extra space used by iterative reversal?", options: ["O(1)", "O(n)"], answer: 0, explain: "Only three pointers (prev, cur, nxt), whatever the length.", hint: "Count the variables in the table.", proof: '[data-proof="vars"]' },
      ]}
    />
  );
}

/* ================================================================= 4. Middle node and cycle (slow and fast) */

type SMode = "middle" | "cycle";
const MID_CODE = "slow = head; fast = head\nwhile fast != NULL and fast.next != NULL:\n    slow = slow.next\n    fast = fast.next.next\nreturn slow";
const CYC_CODE = "slow = head; fast = head\nwhile fast != NULL and fast.next != NULL:\n    slow = slow.next\n    fast = fast.next.next\n    if slow == fast: return true\nreturn false";
type FS = { slow: number; fast: number | null; slowTrail: number[]; fastTrail: number[]; result?: { ok: boolean; text: string } };

function slowFastFrames(mode: SMode, vals: number[], loop: boolean): Frame<FS>[] {
  const { next } = chainOf(vals);
  if (mode === "cycle" && loop) next[vals.length - 1] = 1;
  const v = (id: number | null) => (id == null ? "NULL" : vals[id]);
  let slow = 0;
  let fast: number | null = 0;
  const st = [vals[0]];
  const ft = [vals[0]];
  const frames: Frame<FS>[] = [{ line: 0, caption: `slow = fast = head (${vals[0]}).`, vars: [["slow", v(slow)], ["fast", v(fast)], ["step", 0]], state: { slow, fast, slowTrail: [...st], fastTrail: [...ft] } }];
  let step = 0;
  while (fast != null && next[fast] != null) {
    step++;
    slow = next[slow] as number;
    fast = next[next[fast] as number] ?? null;
    st.push(vals[slow]);
    ft.push(fast == null ? ("NULL" as unknown as number) : vals[fast]);
    frames.push({ line: [1, 2, 3], caption: `slow moves 1 → ${v(slow)}; fast moves 2 → ${v(fast)}.`, vars: [["slow", v(slow)], ["fast", v(fast)], ["step", step]], state: { slow, fast, slowTrail: [...st], fastTrail: [...ft] } });
    if (mode === "cycle" && slow === fast) {
      frames.push({ line: 4, caption: `slow == fast at ${vals[slow]}: they meet, so there is a cycle. Return true.`, vars: [["slow", v(slow)], ["fast", v(fast)], ["step", step]], state: { slow, fast, slowTrail: [...st], fastTrail: [...ft], result: { ok: true, text: `cycle found: they meet at ${vals[slow]}` } } });
      return frames;
    }
    if (step > 30) break;
  }
  const why = fast == null ? "fast is NULL" : "fast.next is NULL";
  if (mode === "middle") frames.push({ line: [1, 4], caption: `${why}: fast reached the end, so slow is at the middle. Return ${vals[slow]}.`, vars: [["slow", v(slow)], ["fast", v(fast)], ["step", step]], state: { slow, fast, slowTrail: [...st], fastTrail: [...ft], result: { ok: true, text: `middle = ${vals[slow]}` } } });
  else frames.push({ line: [1, 5], caption: `${why}: fast reached the end without meeting slow, so there is no cycle. Return false.`, vars: [["slow", v(slow)], ["fast", v(fast)], ["step", step]], state: { slow, fast, slowTrail: [...st], fastTrail: [...ft], result: { ok: false, text: "no cycle (false)" } } });
  return frames;
}

export function SlowFastDemo() {
  const [mode, setMode] = useState<SMode>("middle");
  const [list, setList] = useState([1, 2, 3, 4, 5]);
  const [loop, setLoop] = useState(true);
  const frames = useMemo(() => slowFastFrames(mode, list, loop), [mode, list, loop]);
  const { nodes, next } = chainOf(list);
  if (mode === "cycle" && loop) next[list.length - 1] = 1;
  const choose = (m: SMode) => {
    setMode(m);
    setList(m === "middle" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]);
    setLoop(true);
  };
  const isDefault = mode === "middle" ? list.join() === "1,2,3,4,5" : list.join() === "1,2,3,4" && loop;

  return (
    <AlgoDemo
      topicId="dlists"
      conceptId="daa-l-slowfast"
      title="Slow and fast: the middle node and Floyd's cycle check"
      caption="slow (amber) moves one node, fast (blue) moves two. Without a cycle, fast reaches the end and slow is at the middle. Turn on the loop back to node 2: fast goes round and catches slow at node 4."
      code={mode === "middle" ? MID_CODE : CYC_CODE}
      codeLabel={mode === "middle" ? "Pseudocode (Q10)" : "Pseudocode (Q11)"}
      frames={frames}
      runKey={`${mode}|${list.join()}|${loop}`}
      isDefault={isDefault}
      headline={`${arrow(list)}${mode === "cycle" && loop ? ` → back to ${list[1]}` : ""}`}
      render={(f) => {
        const s = f.state;
        const map: Record<number, Tone | undefined> = {};
        if (s.result?.ok) map[s.slow] = "ok";
        const tags: LTag[] = [{ id: 0, label: "head", tone: "main" }, { id: s.slow, label: "slow", tone: "look" }];
        if (s.fast != null) tags.push({ id: s.fast, label: "fast", tone: "alt" });
        return (
          <>
            <DzList name="list" proof="list" label={`List ${arrow(list)}${mode === "cycle" && loop ? " with a loop back to node 2" : ""}`} nodes={tone(nodes, map)} next={next} tags={tags} />
            <div className="dz-box" data-proof="trail">
              <p className="dz-trail"><b>slow</b>{s.slowTrail.map((t, i) => <span key={i} className="dz-chip is-look">{t}</span>)}</p>
              <p className="dz-trail"><b>fast</b>{s.fastTrail.map((t, i) => <span key={i} className="dz-chip is-alt">{t}</span>)}</p>
            </div>
            {s.result ? s.result.ok ? <DzResult><b>{s.result.text}</b></DzResult> : <DzResult state="bad"><b>{s.result.text}</b></DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Find" value={mode} onChange={choose} options={[{ value: "middle", label: "Middle node (Q10)" }, { value: "cycle", label: "Cycle check (Q11)" }]} />
          {mode === "cycle" ? (
            <DzModes label="Last node points to" value={loop ? "loop" : "null"} onChange={(value) => setLoop(value === "loop")} options={[{ value: "loop", label: `node 2 (loop)` }, { value: "null", label: "NULL (no loop)" }]} />
          ) : null}
          <TryOwn label="Your list (2 to 8 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={listCheck({ ...listLimits, minLen: 2, sample: "1, 2, 3, 4, 5" })} examples={mode === "middle" ? [{ value: "1, 2, 3, 4, 5" }, { value: "1, 2, 3, 4" }] : [{ value: "1, 2, 3, 4" }]} />
        </>
      }
      predict={{ question: "1 → 2 → 3 → 4 → back to 2. Where do slow and fast meet?", options: ["At 4", "At 2", "They never meet"], answer: 0, explain: "slow 2, 3, 4 and fast 3, 2, 4 → they meet at 4." }}
      challenges={[
        { kind: "choice", prompt: "Middle of 1 → 2 → 3 → 4 → 5?", options: ["3", "2", "4"], answer: 0, explain: "slow 1, 2, 3 while fast 1, 3, 5 → middle = 3.", hint: "Read the slow trail.", proof: '[data-proof="trail"]' },
        { kind: "choice", prompt: "Middle of the even list 1 → 2 → 3 → 4?", options: ["3 (the second middle)", "2", "2.5"], answer: 0, explain: "fast becomes NULL after slow reaches 3, so it returns 3.", hint: "Try the 1, 2, 3, 4 chip in Middle node.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "With no cycle, how does Floyd's method stop?", options: ["fast reaches NULL first", "slow reaches NULL first", "It never stops"], answer: 0, explain: "fast moves two at a time, so it hits the end first and the method returns false.", hint: "Set the last node to NULL in Cycle check.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

/* ================================================================= 5. Common elements with a dummy node */

const MERGE_CODE = "dummy = new node; tail = dummy\nwhile l1 != NULL and l2 != NULL:\n    if l1.data == l2.data:\n        tail.next = new node(l1.data); tail = tail.next\n        l1 = l1.next; l2 = l2.next\n    else if l1.data < l2.data: l1 = l1.next\n    else: l2 = l2.next\nreturn dummy.next";
type MS = { i: number; j: number; res: number[]; justAdded: boolean; done: boolean };

function mergeFrames(a: number[], b: number[]): Frame<MS>[] {
  let i = 0;
  let j = 0;
  const res: number[] = [];
  const v = (list: number[], k: number) => (k < list.length ? list[k] : "NULL");
  const vars = (): [string, string | number][] => [["l1", v(a, i)], ["l2", v(b, j)], ["tail", res.length ? res[res.length - 1] : "dummy"]];
  const frames: Frame<MS>[] = [{ line: 0, caption: "dummy = new node; tail = dummy. The result starts with the spare dummy node.", vars: vars(), state: { i, j, res: [], justAdded: false, done: false } }];
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      res.push(a[i]);
      const val = a[i];
      i++;
      j++;
      frames.push({ line: [1, 2, 3, 4], caption: `${val} = ${val}: copy it after tail (tail = ${val}), and move both l1 and l2.`, vars: vars(), state: { i, j, res: [...res], justAdded: true, done: false } });
    } else if (a[i] < b[j]) {
      frames.push({ line: [1, 2, 5], caption: `${a[i]} < ${b[j]}: l1 has the smaller value, so l1 = l1.next.`, vars: vars(), state: { i, j, res: [...res], justAdded: false, done: false } });
      i++;
    } else {
      frames.push({ line: [1, 2, 6], caption: `${a[i]} > ${b[j]}: l2 has the smaller value, so l2 = l2.next.`, vars: vars(), state: { i, j, res: [...res], justAdded: false, done: false } });
      j++;
    }
  }
  frames.push({ line: [1, 7], caption: `${i >= a.length ? "l1" : "l2"} is NULL, so stop. Return dummy.next → ${res.length ? res.join(" → ") : "NULL (no common elements)"}.`, vars: vars(), state: { i, j, res: [...res], justAdded: false, done: true } });
  return frames;
}

export function MergeDemo() {
  const [a, setA] = useState([1, 3, 5, 7]);
  const [b, setB] = useState([3, 4, 7, 9]);
  const frames = useMemo(() => mergeFrames(a, b), [a, b]);
  const la = chainOf(a);
  const lb = chainOf(b);

  return (
    <AlgoDemo
      topicId="dlists"
      conceptId="daa-l-merge"
      title="Common elements: two lists walked together"
      caption="l1 and l2 walk the two sorted lists. Equal values are copied after tail in the result; otherwise the list with the smaller value moves on. The result starts with a dummy node (D), so the first copy needs no special case."
      code={MERGE_CODE}
      codeLabel="Pseudocode (Q13)"
      frames={frames}
      runKey={`${a.join()}|${b.join()}`}
      isDefault={a.join() === "1,3,5,7" && b.join() === "3,4,7,9"}
      headline={`l1 = ${arrow(a)}, l2 = ${arrow(b)}`}
      render={(f) => {
        const s = f.state;
        const rNodes: LNode[] = [{ id: -1, val: "D", tone: "faint" }, ...s.res.map((val, k): LNode => ({ id: k, val, tone: "ok", enter: s.justAdded && k === s.res.length - 1 }))];
        const rNext: Next = Object.fromEntries(rNodes.map((node, k) => [node.id, k < rNodes.length - 1 ? rNodes[k + 1].id : null]));
        const tailId = rNodes[rNodes.length - 1].id;
        const dim = (list: number[], k: number) => tone(chainOf(list).nodes, Object.fromEntries(list.map((_, x) => [x, x < k ? "faint" : x === k ? "look" : undefined])) as Record<number, Tone | undefined>);
        return (
          <>
            <DzList name="l1" proof="l1" label={`List 1 ${arrow(a)}`} nodes={dim(a, s.i)} next={la.next} tags={s.i < a.length ? [{ id: s.i, label: "l1" }] : []} />
            <DzList name="l2" proof="l2" label={`List 2 ${arrow(b)}`} nodes={tone(dim(b, s.j), {})} next={lb.next} tags={s.j < b.length ? [{ id: s.j, label: "l2", tone: "alt" }] : []} />
            <DzList name="result (dummy first)" proof="result" label={`Result ${arrow(s.res)}`} nodes={rNodes} next={rNext} tags={[{ id: -1, label: "dummy", tone: "main" }, { id: tailId, label: "tail", tone: "alt2" }]} />
            {s.done ? <DzResult>dummy.next → <b>{s.res.length ? s.res.join(" → ") : "NULL"}</b></DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <TryOwn label="l1, sorted (1 to 8 values)" value={a.join(", ")} onValue={(t) => setA(toNums(t))} check={listCheck({ ...listLimits, minLen: 1, sample: "1, 3, 5, 7", sorted: true })} examples={[{ value: "1, 3, 5, 7" }]} />
          <TryOwn label="l2, sorted (1 to 8 values)" value={b.join(", ")} onValue={(t) => setB(toNums(t))} check={listCheck({ ...listLimits, minLen: 1, sample: "3, 4, 7, 9", sorted: true })} examples={[{ value: "3, 4, 7, 9" }]} />
        </>
      }
      predict={{ question: "l1 = 1 → 3 → 5 → 7, l2 = 3 → 4 → 7 → 9. First step compares 1 and 3. What moves?", options: ["l1 (1 is smaller)", "l2", "Both"], answer: 0, explain: "1 < 3, so 1 cannot be common: l1 = l1.next." }}
      challenges={[
        { kind: "choice", prompt: "Common elements of 1 → 3 → 5 → 7 and 3 → 4 → 7 → 9?", options: ["3 → 7", "3 → 4 → 7", "1 → 3 → 5 → 7 → 9"], answer: 0, explain: "Only 3 and 7 are in both lists.", hint: "Play to the end and read the result list.", proof: '[data-proof="result"]' },
        { kind: "choice", prompt: "Why start the result with a dummy node?", options: ["To avoid a special case for the first result node", "To save memory", "To sort the lists"], answer: 0, explain: "tail starts at the dummy, so every result node, even the first, is attached with tail.next.", hint: "Look at the D box.", proof: '[data-proof="result"]' },
        { kind: "choice", prompt: "What does the algorithm return?", options: ["dummy.next", "dummy", "tail"], answer: 0, explain: "The dummy is only a placeholder; the real result starts after it.", hint: "Read the last line of the code.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}
