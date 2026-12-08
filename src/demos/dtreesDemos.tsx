import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { AlgoDemo, DzModes, DzResult, DzStack, DzTree, bstFrom, bstInsert, cloneTree, inorderIds, listCheck, numCheck, toNums, treeFrom, type Frame, type TTag, type Tone, type TreeT } from "./daaKit";

/* ----------------------------------------------------------------- trees from the question bank */

type PresetKey = "q3" | "q9" | "q5" | "q13" | "q10" | "q12" | "custom";
const PRESETS: Record<Exclude<PresetKey, "custom">, { label: string; tree: () => TreeT }> = {
  q3: { label: "Q3: A (B (D, E), C)", tree: () => treeFrom(["A", ["B", ["D"], ["E"]], ["C"]]) },
  q9: { label: "Q9: 1 (2 (4, 5), 3)", tree: () => treeFrom([1, [2, [4], [5]], [3]]) },
  q5: { label: "Q5: 8 (3, 10)", tree: () => treeFrom([8, [3], [10]]) },
  q13: { label: "Q13: 1 (2, 3)", tree: () => treeFrom([1, [2], [3]]) },
  q10: { label: "Q10: 1 (2 (3))", tree: () => treeFrom([1, [2, [3]]]) },
  q12: { label: "Q12: 45 (25 (15, 35), 65 (55))", tree: () => treeFrom([45, [25, [15], [35]], [65, [55], null]]) },
};
const keysCheck = (sample: string) => listCheck({ min: 0, max: 99, minLen: 1, maxLen: 9, sample });
const valOf = (t: TreeT, id: number | null) => (id == null ? "NULL" : t.nodes[id].v);
const ord = (k: number) => `${k}${k % 10 === 1 && k % 100 !== 11 ? "st" : k % 10 === 2 && k % 100 !== 12 ? "nd" : k % 10 === 3 && k % 100 !== 13 ? "rd" : "th"}`;
const names = (t: TreeT, ids: number[]) => ids.map((id) => t.nodes[id].v).join(" ");

/** Chooses a bank tree (buttons) or builds a BST from typed keys. */
function TreePicker({ presets, value, onPreset, keys, onKeys }: { presets: Exclude<PresetKey, "custom">[]; value: PresetKey; onPreset: (key: PresetKey) => void; keys: string; onKeys: (text: string) => void }) {
  return (
    <>
      <div className="field">
        <span className="field-label">Tree from the question bank</span>
        <div className="dz-btns">
          {presets.map((key) => (
            <button key={key} type="button" className={`dz-btn${value === key ? " is-main" : ""}`} aria-pressed={value === key} onClick={() => onPreset(key)}>
              {PRESETS[key].label}
            </button>
          ))}
        </div>
      </div>
      <TryOwn
        label="Or build a BST from your keys (1 to 9 numbers, 0 to 99)"
        value={keys}
        onValue={(text) => {
          onKeys(text);
          onPreset("custom");
        }}
        check={keysCheck("45, 25, 65, 15, 35, 55")}
      />
    </>
  );
}

function usePickedTree(first: Exclude<PresetKey, "custom">) {
  const [key, setKey] = useState<PresetKey>(first);
  const [keys, setKeys] = useState("45, 25, 65, 15, 35, 55");
  const tree = useMemo(() => (key === "custom" ? bstFrom(toNums(keys)) : PRESETS[key].tree()), [key, keys]);
  return { key, setKey, keys, setKeys, tree, runKey: key === "custom" ? `custom|${keys}` : key };
}

/* ================================================================= 1. Traversals */

type TrMode = "pre" | "in" | "post";
const PRE_CODE = "if root == NULL: return\npush root\nwhile stack not empty:\n    node = pop\n    print node.data\n    if node.right != NULL: push node.right\n    if node.left != NULL: push node.left";
const IN_CODE = "inorder(node):\n    if node == NULL: return\n    inorder(node.left)\n    print node.data\n    inorder(node.right)";
const POST_CODE = "postorder(node):\n    if node == NULL: return\n    postorder(node.left)\n    postorder(node.right)\n    print node.data";
type TrS = { cur: number | null; out: number[]; stack: string[] };

function traversalFrames(mode: TrMode, t: TreeT): Frame<TrS>[] {
  const frames: Frame<TrS>[] = [];
  const out: number[] = [];
  const v = (id: number | null) => valOf(t, id);
  if (mode === "pre") {
    const stack: number[] = [];
    const vars = (node: number | string): [string, string | number][] => [["node", node], ["stack (top last)", stack.map((id) => v(id)).join(" ") || "empty"], ["printed", names(t, out) || "–"]];
    const snap = (cur: number | null): TrS => ({ cur, out: [...out], stack: stack.map((id) => String(v(id))) });
    if (t.root == null) return [{ line: 0, caption: "root is NULL: nothing to print.", why: "An empty tree has no nodes, so every traversal of it prints nothing.", vars: vars("–"), state: snap(null) }];
    stack.push(t.root);
    frames.push({ line: [0, 1], caption: `push the root ${v(t.root)}.`, why: "The stack holds the nodes still waiting to be visited. Recursion would keep these on its call stack; here we keep them ourselves.", vars: vars("–"), state: snap(null) });
    while (stack.length) {
      const id = stack.pop() as number;
      out.push(id);
      frames.push({ line: [2, 3, 4], caption: `pop ${v(id)} and print it → ${names(t, out)}.`, why: `Preorder prints a node before anything in its subtrees, so ${v(id)} is printed the moment it is popped, before its children are even pushed.`, vars: vars(v(id)), state: snap(id) });
      const { l, r } = t.nodes[id];
      if (r != null) stack.push(r);
      if (l != null) stack.push(l);
      const top = stack.length ? v(stack[stack.length - 1]) : null;
      frames.push({
        line: [5, 6],
        caption: l != null && r != null ? `push ${v(r)} (right) then ${v(l)} (left): ${v(l)} is on top, so the left side comes next.` : l != null || r != null ? `push its only child ${v(l ?? r)}.` : `${v(id)} is a leaf: nothing to push.`,
        why:
          l != null && r != null
            ? `A stack is last in, first out. Pushing ${v(r)} first keeps it underneath, so the whole left subtree of ${v(l)} is printed before ${v(r)} comes out: node, left, right.`
            : l != null || r != null
              ? `Its child ${v(l ?? r)} must still be visited, so it waits on the stack.`
              : top != null
                ? `A leaf has no subtrees, so the next node to visit is the one waiting on top of the stack (${top}).`
                : "A leaf has no subtrees, and nothing else is waiting.",
        vars: vars(v(id)),
        state: snap(id),
      });
    }
    frames.push({ line: 2, caption: `The stack is empty: preorder = ${names(t, out)}.`, why: "Every node was pushed once and popped once, so nothing is missed or printed twice, and the work is O(n).", vars: vars("–"), state: snap(null) });
    return frames;
  }
  const calls: number[] = [];
  const fn = mode === "in" ? "inorder" : "postorder";
  const vars = (node: number | string): [string, string | number][] => [["node", node], ["calls open", calls.length], ["printed", names(t, out) || "–"]];
  const snap = (cur: number | null): TrS => ({ cur, out: [...out], stack: calls.map((id) => `${fn}(${v(id)})`) });
  const go = (id: number | null) => {
    if (id == null) return;
    calls.push(id);
    const { l, r } = t.nodes[id];
    frames.push({
      line: [0, 1, 2],
      caption: `${fn}(${v(id)}): not NULL, so first go left${l == null ? " (NULL, returns at once)" : ` to ${v(l)}`}.`,
      why: `${mode === "in" ? `Inorder prints the whole left subtree before the node, so ${v(id)} waits on the call stack while the left call runs.` : `Postorder prints a node only after both of its subtrees, so ${v(id)} waits on the call stack through both calls.`}${l == null ? " A NULL child is the base case: that call returns at once and prints nothing." : ""}`,
      vars: vars(v(id)),
      state: snap(id),
    });
    go(l);
    if (mode === "in") {
      out.push(id);
      frames.push({ line: 3, caption: `Back at ${v(id)} after its left subtree: print ${v(id)} → ${names(t, out)}.${r != null ? ` Then go right to ${v(r)}.` : ""}`, why: `The left call has returned, so every node in ${v(id)}'s left subtree is already printed. Printing ${v(id)} now puts it between its two subtrees; in a BST that is exactly its sorted position.`, vars: vars(v(id)), state: snap(id) });
      go(r);
    } else {
      if (r != null) frames.push({ line: 3, caption: `Left of ${v(id)} is done; now go right to ${v(r)}.`, why: `${v(id)} still cannot be printed: postorder needs its right subtree finished too.`, vars: vars(v(id)), state: snap(id) });
      go(r);
      out.push(id);
      frames.push({ line: 4, caption: `Both subtrees of ${v(id)} are done: print ${v(id)} → ${names(t, out)}.`, why: `Both child calls have returned, so everything below ${v(id)} is already printed and the parent comes last. That is why postorder is used to delete a tree: children are freed before their parent.`, vars: vars(v(id)), state: snap(id) });
    }
    calls.pop();
  };
  go(t.root);
  frames.push({ line: -1, caption: `All calls have returned: ${fn} = ${names(t, out)}.`, why: "Each node gets exactly one call and is printed once, so the traversal is O(n). The call stack was never deeper than the height of the tree.", vars: vars("–"), state: snap(null) });
  return frames;
}

export function TraversalDemo() {
  const pick = usePickedTree("q3");
  const [mode, setMode] = useState<TrMode>("pre");
  const frames = useMemo(() => traversalFrames(mode, pick.tree), [mode, pick.tree]);
  const fn = mode === "pre" ? "Preorder" : mode === "in" ? "Inorder" : "Postorder";
  return (
    <AlgoDemo
      topicId="dtrees"
      conceptId="daa-t-trav"
      title="Traversal player: preorder, inorder, postorder"
      caption="All three orders visit the same nodes; they differ only in when a node is printed: before its subtrees (pre), between them (in) or after them (post). The amber node is being visited, green nodes are printed. Preorder runs with an explicit stack (right pushed before left); inorder and postorder show their recursive call stack."
      idea={{
        idea: "A binary tree is a node plus two smaller trees, so a traversal handles the node and recursively handles each subtree. The only choice is where the node goes: before (pre), between (in) or after (post) its left and right subtrees.",
        correct:
          mode === "pre"
            ? "The stack does what recursion would do. Right is pushed before left, so the left subtree is finished completely before the right one starts. Every node is pushed once and popped once, so none is missed or repeated."
            : mode === "in"
              ? "Each call finishes its whole left subtree, prints its node, then does its right subtree. If every smaller subtree comes out as left, node, right, the whole tree does too (induction on size). On a BST this gives sorted order."
              : "Each call prints its node only after both child calls have returned, so every node is printed after all the nodes below it, and the root is always last.",
        cost: "Each node is visited exactly once: O(n) time. The extra space is the stack, which grows only as deep as the tree: O(h), which is O(log n) for a balanced tree and O(n) for a chain.",
      }}
      code={mode === "pre" ? PRE_CODE : mode === "in" ? IN_CODE : POST_CODE}
      codeLabel={mode === "pre" ? "Pseudocode (Q9, iterative preorder)" : mode === "in" ? "Pseudocode (Q5)" : "Pseudocode (Q13)"}
      frames={frames}
      runKey={`${mode}|${pick.runKey}`}
      isDefault={mode === "pre" && pick.key === "q3"}
      headline={`${fn} of ${pick.key === "custom" ? `the BST of ${pick.keys}` : PRESETS[pick.key].label.replace(/^Q\d+: /, "")}`}
      render={(f) => {
        const s = f.state;
        const tones: Record<number, Tone | undefined> = {};
        s.out.forEach((id) => (tones[id] = "ok"));
        if (s.cur != null) tones[s.cur] = "look";
        const tags: TTag[] = s.out.map((id, k) => ({ id, label: `${k + 1}`, tone: "ok", below: true }));
        return (
          <>
            <DzTree tree={pick.tree} tones={tones} tags={tags} label={`Tree, ${fn.toLowerCase()} so far ${names(pick.tree, s.out)}`} />
            <div className="dz-two">
              <DzStack title={mode === "pre" ? "Stack (top first)" : "Call stack"} label={`Stack ${s.stack.join(", ")}`} items={s.stack.map((text, i) => ({ text, tone: (i === s.stack.length - 1 ? "look" : undefined) as Tone | undefined }))} />
              <div className="dz-stack" data-proof="output">
                <p className="dz-label">Output</p>
                <p className="dz-out">{s.out.length ? s.out.map((id, i) => <span key={`${i}-${id}`}>{pick.tree.nodes[id].v}</span>) : <em>nothing printed yet</em>}</p>
              </div>
            </div>
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Order" value={mode} onChange={setMode} options={[{ value: "pre", label: "Preorder (stack)" }, { value: "in", label: "Inorder" }, { value: "post", label: "Postorder" }]} />
          <TreePicker presets={["q3", "q9", "q5", "q13"]} value={pick.key} onPreset={pick.setKey} keys={pick.keys} onKeys={pick.setKeys} />
        </>
      }
      predict={{ question: "Iterative preorder pops A and pushes its children. Which child is pushed first?", context: "Tree A (B (D, E), C): root A has left child B and right child C; B has left child D and right child E.", options: ["C (the right child)", "B (the left child)"], answer: 0, explain: "Right is pushed before left so that left is on top and is processed first." }}
      challenges={[
        { kind: "choice", prompt: "Preorder of A (B (D, E), C)?", context: "Tree A (B (D, E), C): root A has left child B and right child C; B has left child D and right child E.", options: ["A B D E C", "D B E A C", "D E B C A"], answer: 0, explain: "Node, left, right: A, then B's subtree (B D E), then C.", hint: "Play Preorder on the Q3 tree.", proof: '[data-proof="output"]' },
        { kind: "choice", prompt: "Inorder of A (B (D, E), C)?", context: "Tree A (B (D, E), C): root A has left child B and right child C; B has left child D and right child E.", options: ["D B E A C", "A B D E C", "D E B C A"], answer: 0, explain: "Left, node, right: D B E, then A, then C.", hint: "Choose Inorder.", proof: '[data-proof="output"]' },
        { kind: "choice", prompt: "Postorder of A (B (D, E), C)?", context: "Tree A (B (D, E), C): root A has left child B and right child C; B has left child D and right child E.", options: ["D E B C A", "D B E A C", "A B D E C"], answer: 0, explain: "Left, right, node: D E B, then C, then A last.", hint: "Choose Postorder.", proof: '[data-proof="output"]' },
        { kind: "choice", prompt: "What is the only real difference between preorder, inorder and postorder?", options: ["When the node is printed relative to its two subtrees", "Which nodes are visited", "How many times each node is visited"], answer: 0, explain: "All three visit every node exactly once, in the same left-before-right recursion. Only the moment of printing the node moves: before, between or after its subtrees.", hint: "Read the Key idea panel.", proof: '[data-proof="idea"]' },
      ]}
    />
  );
}

/* ================================================================= 2. Height and leaves (bottom-up) */

type HMode = "height" | "leaves";
const H_CODE = "height(node):\n    if node == NULL: return -1\n    return 1 + max(height(node.left), height(node.right))";
const L_CODE = "countLeaves(node):\n    if node == NULL: return 0\n    if node.left == NULL and node.right == NULL: return 1\n    return countLeaves(node.left) + countLeaves(node.right)";
type HS = { cur: number | null; done: Record<number, number> };

function bottomUpFrames(mode: HMode, t: TreeT): Frame<HS>[] {
  const done: Record<number, number> = {};
  const frames: Frame<HS>[] = [];
  const v = (id: number | null) => valOf(t, id);
  const fn = mode === "height" ? "height" : "countLeaves";
  const empty = mode === "height" ? -1 : 0;
  const show = (x: number) => (x < 0 ? `−${-x}` : String(x));
  frames.push({ line: 0, caption: mode === "height" ? "Each node needs its children's heights first, so the work goes bottom-up. NULL counts −1." : "Each node needs its children's counts first, so the work goes bottom-up. NULL counts 0.", vars: [["node", "–"], [fn, "–"]], state: { cur: null, done: {} } });
  if (t.root == null) {
    frames.push({ line: 1, caption: `The tree is empty: ${fn}(NULL) = ${show(empty)}.`, why: mode === "height" ? "There is no path at all, so we use −1: one less than a single node's height of 0." : "An empty tree has no nodes, so it has no leaves.", vars: [["node", "NULL"], [fn, empty]], state: { cur: null, done: {} } });
    return frames;
  }
  const go = (id: number | null): number => {
    if (id == null) return empty;
    const { l, r } = t.nodes[id];
    const a = go(l);
    const b = go(r);
    let res: number;
    let caption: string;
    let why: string;
    let line: number[];
    if (mode === "height") {
      res = 1 + Math.max(a, b);
      caption = `height(${v(id)}) = 1 + max(${l == null ? "NULL −1" : `${v(l)}: ${show(a)}`}, ${r == null ? "NULL −1" : `${v(r)}: ${show(b)}`}) = ${res}.${l == null && r == null ? " A leaf has height 0." : ""}`;
      if (l == null && r == null) why = `Both children are NULL (−1), so 1 + (−1) = 0: the longest path down from ${v(id)} has no edges. This is why NULL is −1.`;
      else if (l != null && r != null && a === b) why = `Both subtrees are equally tall (${show(a)}), so either one gives the longest path. One more edge from ${v(id)} down to that child adds 1.`;
      else why = `The longest path down from ${v(id)} must go through its taller child, ${v(a >= b ? l : r)} (height ${show(Math.max(a, b))}). One more edge to reach that child adds 1.`;
      line = [0, 2];
    } else if (l == null && r == null) {
      res = 1;
      caption = `countLeaves(${v(id)}): no children, so it is a leaf → 1.`;
      why = `This is a base case: ${v(id)} has no children, so it is a leaf itself, and the recursion stops here.`;
      line = [0, 2];
    } else {
      res = a + b;
      caption = `countLeaves(${v(id)}) = ${l == null ? "0 (NULL)" : `${a} (${v(l)})`} + ${r == null ? "0 (NULL)" : `${b} (${v(r)})`} = ${res}.`;
      why = `${v(id)} has a child, so it is not a leaf and adds nothing itself. Every leaf below it is in exactly one of its two subtrees, so adding the two counts counts each leaf once.`;
      line = [0, 3];
    }
    done[id] = res;
    frames.push({ line, caption, why, vars: [["node", v(id)], [fn, res]], state: { cur: id, done: { ...done } } });
    return res;
  };
  const total = go(t.root);
  const leaves = Object.keys(t.nodes).map(Number).filter((id) => t.nodes[id].l == null && t.nodes[id].r == null);
  frames.push({
    line: -1,
    caption: mode === "height" ? `Root ${v(t.root)} (no parent) has height ${total}. Leaves (no children): ${leaves.map((id) => v(id)).join(", ")}.` : `Total: ${total} leaf node${total === 1 ? "" : "s"} (${leaves.map((id) => v(id)).join(", ")}).`,
    why: `Every node was answered once, right after its children, so the whole job is O(n). The root's answer covers the whole tree because every node lies below the root.`,
    vars: [["node", v(t.root)], [fn, total]],
    state: { cur: null, done: { ...done } },
  });
  return frames;
}

function BottomUpDemo({ conceptId, first }: { conceptId: string; first: HMode }) {
  const [mode, setMode] = useState<HMode>(first);
  const pick = usePickedTree(first === "height" ? "q10" : "q12");
  const frames = useMemo(() => bottomUpFrames(mode, pick.tree), [mode, pick.tree]);
  const choose = (m: HMode) => {
    setMode(m);
    pick.setKey(m === "height" ? "q10" : "q12");
  };
  const t = pick.tree;
  const root = t.root;
  const leaves = Object.keys(t.nodes).map(Number).filter((id) => t.nodes[id].l == null && t.nodes[id].r == null);
  return (
    <AlgoDemo
      topicId="dtrees"
      conceptId={conceptId}
      title={first === "height" ? "Height, bottom-up: each node waits for its children" : "Counting leaves, bottom-up"}
      caption={mode === "height" ? "A node's height depends on its children's heights, so the answers are filled in bottom-up (postorder): 1 + the larger child height, with NULL as −1. Leaves get 0; the root's value is the height of the tree." : "A tree's leaves are its left subtree's leaves plus its right subtree's leaves, so the counts are filled in bottom-up: a leaf counts 1, NULL counts 0, and any other node adds its two children."}
      idea={
        mode === "height"
          ? {
              idea: "Height is defined through the subtrees: the longest path down from a node goes to one child and then continues as that child's longest path. So height(node) = 1 + the larger child height, and a node can only be answered after both its children.",
              correct: "Base case: an empty tree is −1, which makes a single node 1 + max(−1, −1) = 0. If the children's heights are right, the longest path from the node is one edge plus the longer of them, so by induction every node gets the right value.",
              cost: "Each node is visited once and does O(1) work after its children return: O(n). The recursion is as deep as the tree, O(h).",
            }
          : {
              idea: "The leaves of a tree are just the leaves of its left subtree plus the leaves of its right subtree. Count each side recursively and add.",
              correct: "Two base cases stop the recursion: NULL has no leaves (0), and a node with no children is a leaf (1). Every other node is not a leaf, and its two subtrees share no nodes, so adding their counts counts each leaf exactly once.",
              cost: "Each node is visited once with O(1) work: O(n) time, O(h) recursion depth.",
            }
      }
      code={mode === "height" ? H_CODE : L_CODE}
      codeLabel={mode === "height" ? "Pseudocode (Q10)" : "Pseudocode (Q12)"}
      frames={frames}
      runKey={`${mode}|${pick.runKey}`}
      isDefault={mode === first && pick.key === (first === "height" ? "q10" : "q12")}
      headline={mode === "height" ? "height(node) = 1 + max(left, right)" : "countLeaves(node) = left + right"}
      render={(f, index, all) => {
        const s = f.state;
        const tones: Record<number, Tone | undefined> = {};
        Object.keys(s.done).forEach((id) => (tones[Number(id)] = "main"));
        if (s.cur != null) tones[s.cur] = "look";
        const last = index === all.length - 1;
        if (last && mode === "leaves") leaves.forEach((id) => (tones[id] = "ok"));
        const tags: TTag[] = Object.entries(s.done).map(([id, x]) => ({ id: Number(id), label: mode === "height" ? `h=${x}` : `${x}`, tone: Number(id) === s.cur ? "look" : "main", below: true }));
        return (
          <>
            <DzTree tree={t} tones={tones} tags={tags} label={mode === "height" ? "Tree with heights" : "Tree with leaf counts"} />
            <div className="dz-box" data-proof="terms">
              <p className="dz-note-line">
                <b>Root:</b> {valOf(t, root)} (no parent) · <b>Leaves:</b> {leaves.map((id) => t.nodes[id].v).join(", ") || "none"} (no children)
              </p>
            </div>
            {last && root != null ? <DzResult>{mode === "height" ? `height = ${s.done[root]}` : `leaves = ${s.done[root]}`}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Work out" value={mode} onChange={choose} options={[{ value: "height", label: "Height (Q10)" }, { value: "leaves", label: "Count leaves (Q12)" }]} />
          <TreePicker presets={["q10", "q12", "q3"]} value={pick.key} onPreset={pick.setKey} keys={pick.keys} onKeys={pick.setKeys} />
        </>
      }
      predict={first === "height" ? { question: "Root 1 with left child 2, which has left child 3. What is the height?", options: ["2", "3", "1"], answer: 0, explain: "Height counts edges: 1 → 2 → 3 is two edges. height(3) = 0, height(2) = 1, height(1) = 2." } : { question: "How many leaves has 45 (25 (15, 35), 65 (55, NULL))?", context: "Tree 45 (25 (15, 35), 65 (55, NULL)). X (L, R) means node X with left child L and right child R. NULL means no child.", options: ["3", "2", "4"], answer: 0, explain: "15, 35 and 55 have no children; 65 has one child, so it is not a leaf." }}
      challenges={
        first === "height"
          ? [
              { kind: "choice", prompt: "What is the height of a single node?", context: "Here height counts edges, not nodes: height(node) = 1 + max(height(left child), height(right child)).", options: ["0", "1", "−1"], answer: 0, explain: "1 + max(−1, −1) = 0: no edges below it.", hint: "Watch the leaf at the bottom.", proof: '[data-proof="tree"]' },
              { kind: "choice", prompt: "Height of an empty tree?", context: "Here height counts edges, not nodes: height(node) = 1 + max(height(left child), height(right child)).", options: ["−1", "0", "1"], answer: 0, explain: "height(NULL) returns −1, so a single node comes out as 0.", hint: "Read the first code line.", proof: '[data-proof="code"]' },
              { kind: "choice", prompt: "In A (B (D, E), C), which nodes are leaves?", context: "Tree A (B (D, E), C): root A has left child B and right child C; B has left child D and right child E.", options: ["D, E and C", "B and C", "Only C"], answer: 0, explain: "A leaf is a node with no children.", hint: "Pick the Q3 tree.", proof: '[data-proof="terms"]' },
              { kind: "choice", prompt: "Why must height be worked out bottom-up?", options: ["A node's height needs both children's heights first", "The root has no parent", "Leaves are stored first"], answer: 0, explain: "height(node) = 1 + max(height(left), height(right)): the parent's value is built from the children's, so the children are finished first.", hint: "Read the Key idea panel.", proof: '[data-proof="idea"]' },
            ]
          : [
              { kind: "choice", prompt: "countLeaves(25) in this tree is…", context: "Tree 45 (25 (15, 35), 65 (55, NULL)). X (L, R) means node X with left child L and right child R. NULL means no child.", options: ["2", "1", "3"], answer: 0, explain: "1 (15) + 1 (35) = 2.", hint: "Step until 25 gets its number.", proof: '[data-proof="tree"]' },
              { kind: "choice", prompt: "countLeaves(65), where 65 has only a left child 55?", context: "Tree 45 (25 (15, 35), 65 (55, NULL)). X (L, R) means node X with left child L and right child R. NULL means no child.", options: ["1", "2", "0"], answer: 0, explain: "1 (55) + 0 (NULL) = 1.", hint: "Look at 65's number.", proof: '[data-proof="tree"]' },
              { kind: "choice", prompt: "What does countLeaves(NULL) return?", options: ["0", "1", "−1"], answer: 0, explain: "An empty subtree has no leaves. (Height uses −1; leaf counting uses 0.)", hint: "Read the code.", proof: '[data-proof="code"]' },
              { kind: "choice", prompt: "Why is it safe to add the left and right counts?", options: ["The two subtrees share no nodes, so no leaf is counted twice", "Both subtrees always have the same size", "The parent is also a leaf"], answer: 0, explain: "Every leaf below a node lies in exactly one of its two subtrees, so left + right counts each leaf exactly once.", hint: "Read the Why it works line.", proof: '[data-proof="idea"]' },
            ]
      }
    />
  );
}

export const HeightDemo = () => <BottomUpDemo conceptId="daa-t-terms" first="height" />;
export const LeavesDemo = () => <BottomUpDemo conceptId="daa-t-leaves" first="leaves" />;

/* ================================================================= 3. BST search (and the BST property) */

const S_CODE = "cur = root\nwhile cur != NULL:\n    if x == cur.data: return true\n    else if x < cur.data: cur = cur.left\n    else: cur = cur.right\nreturn false";
type SS = { path: number[]; cur: number | null; found: boolean | null };

function searchFrames(t: TreeT, x: number): Frame<SS>[] {
  const path: number[] = [];
  const frames: Frame<SS>[] = [];
  let cur = t.root;
  const total = Object.keys(t.nodes).length;
  frames.push({ line: 0, caption: `cur = root (${valOf(t, cur)}).`, why: "Every key in the tree is below the root, so the root is the only place where the search can start.", vars: [["x", x], ["cur", valOf(t, cur)], ["steps", 0]], state: { path: [], cur, found: null } });
  while (cur != null) {
    path.push(cur);
    const v = t.nodes[cur].v as number;
    if (x === v) {
      frames.push({ line: [1, 2], caption: `${x} == ${v}: found, return true.`, why: `Only ${path.length} of the ${total} nodes were compared: one per level on a single path. Every other node was ruled out without looking at it.`, vars: [["x", x], ["cur", v], ["steps", path.length]], state: { path: [...path], cur, found: true } });
      return frames;
    }
    const next: number | null = x < v ? t.nodes[cur].l : t.nodes[cur].r;
    frames.push({
      line: x < v ? [1, 3] : [1, 4],
      caption: `${x} ${x < v ? "<" : ">"} ${v}: go ${x < v ? "left" : "right"}${next == null ? " → NULL" : ` to ${t.nodes[next].v}`}.`,
      why: x < v ? `Every key in ${v}'s right subtree is larger than ${v}, so it is also larger than ${x}. ${x} cannot be there, and that whole subtree is skipped without a look.` : `Every key in ${v}'s left subtree is smaller than ${v}, so it is also smaller than ${x}. ${x} cannot be there, and that whole subtree is skipped without a look.`,
      vars: [["x", x], ["cur", valOf(t, next)], ["steps", path.length]],
      state: { path: [...path], cur: next, found: null },
    });
    cur = next;
  }
  const lastV = path.length ? t.nodes[path[path.length - 1]].v : null;
  frames.push({ line: [1, 5], caption: `cur is NULL: ${x} is not in the tree, return false.`, why: lastV == null ? "The tree is empty, so there is nothing to find." : `If ${x} were in the tree, the BST rule would force it into exactly this empty place below ${lastV}. Each skipped subtree was ruled out by a comparison, so false is certain without checking any other node.`, vars: [["x", x], ["cur", "NULL"], ["steps", path.length]], state: { path: [...path], cur: null, found: false } });
  return frames;
}

const BST_DEFAULT = "50, 30, 70, 20, 40, 60, 80";

export function BstSearchDemo() {
  const [keys, setKeys] = useState(BST_DEFAULT);
  const [x, setX] = useState(60);
  const tree = useMemo(() => bstFrom(toNums(keys)), [keys]);
  const frames = useMemo(() => searchFrames(tree, x), [tree, x]);
  const sorted = inorderIds(tree).map((id) => tree.nodes[id].v);
  return (
    <AlgoDemo
      topicId="dtrees"
      conceptId="daa-t-bst"
      title="BST search: one path from the root"
      caption="Every left subtree is smaller and every right subtree is larger, so each comparison rules out one whole subtree and the search follows a single path. The path lights up amber until x is found (green) or the walk falls off to NULL (red). Inorder of the same tree comes out sorted."
      idea={{
        idea: "The BST rule (everything in the left subtree is smaller, everything in the right subtree is larger) means one comparison with a node tells us which side x must be on. The other side can be thrown away unseen, just like binary search on a sorted array.",
        correct: "If x < node, every key on the right is bigger than the node and so bigger than x: x cannot be there. The same holds the other way round. So the walk never skips past x, and if it reaches NULL, x is truly absent.",
        cost: "Each comparison moves down one level, so at most h + 1 nodes are checked: O(h). For a balanced tree h ≈ log₂ n, but keys inserted in sorted order make a chain with h = n − 1, and search becomes O(n).",
      }}
      code={S_CODE}
      codeLabel="Pseudocode (Q6)"
      frames={frames}
      runKey={`${keys}|${x}`}
      isDefault={keys === BST_DEFAULT && x === 60}
      headline={`Search for x = ${x}`}
      render={(f) => {
        const s = f.state;
        const tones: Record<number, Tone | undefined> = {};
        const edges: Record<number, Tone | undefined> = {};
        s.path.forEach((id, k) => {
          tones[id] = "look";
          if (k > 0) edges[id] = "look";
        });
        const last = s.path[s.path.length - 1];
        if (s.found && last != null) {
          tones[last] = "ok";
          edges[last] = "ok";
        }
        if (s.found === false && last != null) tones[last] = "bad";
        const tags: TTag[] = s.cur != null && s.found == null ? [{ id: s.cur, label: "cur", tone: "look" }] : [];
        return (
          <>
            <DzTree tree={tree} tones={tones} edges={edges} tags={tags} label={`BST, search path ${s.path.map((id) => tree.nodes[id].v).join(" → ")}`} />
            <div className="dz-box" data-proof="inorder">
              <p className="dz-note-line">
                Inorder: <b>{sorted.join(" ")}</b> (ascending ✔)
              </p>
            </div>
            {s.found != null ? <DzResult state={s.found ? "ok" : "bad"}>{s.path.map((id) => tree.nodes[id].v).join(" → ")}{s.found ? " → found" : " → NULL: not found"}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <TryOwn label="BST keys, inserted in this order (1 to 9 numbers)" value={keys} onValue={setKeys} check={keysCheck(BST_DEFAULT)} examples={[{ value: BST_DEFAULT, label: "Q6 tree" }, { value: "50, 30, 70", label: "Q1 tree" }]} />
          <TryOwn label="Search for x (0 to 99)" value={String(x)} onValue={(t) => setX(Number(t))} check={numCheck(0, 99, "x")} maxLength={2} inputMode="numeric" examples={[{ value: "60", label: "x = 60" }, { value: "35", label: "x = 35" }]} />
        </>
      }
      predict={{ question: "Searching for 60 in 50 (30 (20, 40), 70 (60, 80)): which way first?", context: "BST 50 (30 (20, 40), 70 (60, 80)). X (L, R) means node X with left child L and right child R.", options: ["Right, because 60 > 50", "Left", "It checks both sides"], answer: 0, explain: "Larger values are in the right subtree, so the left side can be skipped." }}
      challenges={[
        { kind: "choice", prompt: "The path to 60 is…", context: "BST 50 (30 (20, 40), 70 (60, 80)). X (L, R) means node X with left child L and right child R.", options: ["50 → 70 → 60", "50 → 30 → 60", "50 → 60"], answer: 0, explain: "60 > 50 → right to 70; 60 < 70 → left to 60: found.", hint: "Play the search to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Which traversal of this BST prints the values in ascending order?", context: "BST 50 (30 (20, 40), 70 (60, 80)). X (L, R) means node X with left child L and right child R.", options: ["Inorder", "Preorder", "Postorder"], answer: 0, explain: "Left subtree, node, right subtree: smaller values always come first.", hint: "Read the line under the tree.", proof: '[data-proof="inorder"]' },
        { kind: "choice", prompt: "Searching for 35 ends how?", context: "BST 50 (30 (20, 40), 70 (60, 80)). X (L, R) means node X with left child L and right child R.", options: ["At NULL: not found", "Found at 30", "Found at 40"], answer: 0, explain: "50 → 30 → 40 → 40.left is NULL, so return false.", hint: "Pick the x = 35 chip.", proof: '[data-proof="tree"]' },
        { kind: "choice", prompt: "When searching for 60, why is it safe to ignore 50's whole left subtree?", context: "BST 50 (30 (20, 40), 70 (60, 80)). X (L, R) means node X with left child L and right child R.", options: ["Every key there is smaller than 50, so smaller than 60", "The left subtree is always empty", "Search only ever goes right"], answer: 0, explain: "The BST rule puts only keys < 50 on the left. 60 > 50, so 60 cannot be among them; one comparison discards the whole subtree.", hint: "Read the Why it works line.", proof: '[data-proof="idea"]' },
      ]}
    />
  );
}

/* ================================================================= 4. BST builder (insert) */

const INS_CODE = "newNode = node with data x\nif root == NULL: root = newNode; return\ncur = root; parent = NULL\nwhile cur != NULL:\n    parent = cur\n    if x < cur.data: cur = cur.left\n    else if x > cur.data: cur = cur.right\n    else: return        // duplicate, not inserted\nif x < parent.data: parent.left = newNode\nelse: parent.right = newNode";
type IS = { tree: TreeT; x: number | null; path: number[]; landed: number | null; dup: boolean; done: boolean };

function insertFrames(keys: number[]): Frame<IS>[] {
  const t: TreeT = { nodes: {}, root: null };
  const frames: Frame<IS>[] = [];
  frames.push({ line: -1, caption: "The tree starts empty (root = NULL).", vars: [["x", "–"], ["cur", "–"], ["parent", "–"]], state: { tree: cloneTree(t), x: null, path: [], landed: null, dup: false, done: false } });
  for (const x of keys) {
    if (t.root == null) {
      const id = bstInsert(t, x) as number;
      frames.push({ line: [0, 1], caption: `Insert ${x}: root is NULL, so ${x} becomes the root.`, why: `An empty tree has only one place for a node. Because ${x} came first, every later key will be compared with ${x} first.`, vars: [["x", x], ["cur", "–"], ["parent", "–"]], state: { tree: cloneTree(t), x, path: [], landed: id, dup: false, done: false } });
      continue;
    }
    const path: number[] = [];
    let cur: number | null = t.root;
    let parent: number = t.root;
    let dup = false;
    while (cur != null) {
      parent = cur;
      path.push(cur);
      const v = t.nodes[cur].v as number;
      if (x === v) {
        dup = true;
        break;
      }
      const next: number | null = x < v ? t.nodes[cur].l : t.nodes[cur].r;
      frames.push({ line: x < v ? [3, 4, 5] : [3, 4, 6], caption: `Insert ${x}: ${x} ${x < v ? "<" : ">"} ${v}, so go ${x < v ? "left" : "right"}${next == null ? " → NULL" : ` to ${t.nodes[next].v}`}.`, why: `The BST rule says every key ${x < v ? "smaller" : "larger"} than ${v} must live in its ${x < v ? "left" : "right"} subtree, so ${x} has no choice: putting it anywhere else would break the rule at ${v}.${next == null ? ` That side is empty, so the search for ${x} ends here.` : ""}`, vars: [["x", x], ["cur", valOf(t, next)], ["parent", v]], state: { tree: cloneTree(t), x, path: [...path], landed: null, dup: false, done: false } });
      cur = next;
    }
    if (dup) {
      frames.push({ line: [3, 4, 7], caption: `Insert ${x}: ${x} is already in the tree, so it is not inserted (duplicate).`, why: "This BST uses strict smaller-left, larger-right, so an equal key has no side to go to. This version keeps each key once and ignores duplicates.", vars: [["x", x], ["cur", x], ["parent", x]], state: { tree: cloneTree(t), x, path: [...path], landed: null, dup: true, done: false } });
      continue;
    }
    const pv = t.nodes[parent].v as number;
    const id = bstInsert(t, x) as number;
    frames.push({ line: x < pv ? [3, 8] : [3, 9], caption: `cur is NULL: ${x} becomes the ${x < pv ? "left" : "right"} child of ${pv}.`, why: `${x} sits on the correct side of every node on its path (${names(t, path)}), so the BST rule still holds everywhere. A new key always lands as a leaf, and no existing node has to move.`, vars: [["x", x], ["cur", "NULL"], ["parent", pv]], state: { tree: cloneTree(t), x, path: [...path], landed: id, dup: false, done: false } });
  }
  const order = inorderIds(t).map((id) => t.nodes[id].v);
  const pre: (number | string)[] = [];
  const preGo = (id: number | null) => {
    if (id == null) return;
    pre.push(t.nodes[id].v);
    preGo(t.nodes[id].l);
    preGo(t.nodes[id].r);
  };
  preGo(t.root);
  frames.push({ line: -1, caption: `All keys inserted. Inorder ${order.join(" ")} is sorted; preorder ${pre.join(" ")}.`, why: `Every insert kept the BST rule, so inorder (left, node, right) must come out sorted.${pre.length ? ` Preorder starts with ${pre[0]} because the first key inserted became the root.` : ""}`, vars: [["inorder", order.join(" ")], ["preorder", pre.join(" ")]], state: { tree: cloneTree(t), x: null, path: [], landed: null, dup: false, done: true } });
  return frames;
}

const INS_DEFAULT = "45, 25, 65, 15, 35, 55";

export function BstInsertDemo() {
  const [keys, setKeys] = useState(INS_DEFAULT);
  const frames = useMemo(() => insertFrames(toNums(keys)), [keys]);
  return (
    <AlgoDemo
      topicId="dtrees"
      conceptId="daa-t-insert"
      title="BST builder: each key travels down and lands in place"
      caption="Insert is a search for the new key that is expected to fail: the key goes left when smaller, right when larger (the amber path), remembering the parent, and lands as a new green leaf exactly where the search hits NULL. At the end, inorder prints the keys sorted."
      idea={{
        idea: "A new key has exactly one correct place: the empty spot where an unsuccessful search for it ends. So insert = search, remember the parent, and hang the new node there as a leaf.",
        correct: "At every node on the way, the key goes to the side the BST rule demands, so once it lands it is on the correct side of all its ancestors. Nothing else moves, so the rule still holds everywhere, which is why inorder stays sorted.",
        cost: "One insert walks one root-to-NULL path: O(h). The insertion order decides h: a mixed order gives about log₂ n, but sorted input such as 10, 20, 30, … builds a chain with h = n − 1, so building n keys can cost O(n²).",
      }}
      code={INS_CODE}
      codeLabel="Pseudocode (Q8)"
      frames={frames}
      runKey={keys}
      isDefault={keys === INS_DEFAULT}
      headline={`Insert ${keys}`}
      render={(f) => {
        const s = f.state;
        const tones: Record<number, Tone | undefined> = {};
        const edges: Record<number, Tone | undefined> = {};
        s.path.forEach((id, k) => {
          tones[id] = s.dup && k === s.path.length - 1 ? "bad" : "look";
          if (k > 0) edges[id] = "look";
        });
        if (s.landed != null) {
          tones[s.landed] = "ok";
          if (s.path.length) edges[s.landed] = "ok";
        }
        const at = s.landed ?? s.path[s.path.length - 1];
        const tags: TTag[] = s.x != null && at != null ? [{ id: at, label: `x = ${s.x}`, tone: s.landed != null ? "ok" : s.dup ? "bad" : "look" }] : [];
        const t = s.tree;
        const order = inorderIds(t).map((id) => t.nodes[id].v);
        return (
          <>
            <DzTree tree={t} tones={tones} edges={edges} tags={tags} label={`BST with ${order.length} keys`} />
            {s.done ? <DzResult>Inorder: <b>{order.join(" ")}</b> (sorted ✔)</DzResult> : null}
          </>
        );
      }}
      controls={<TryOwn label="Keys to insert, in order (1 to 9 numbers, 0 to 99)" value={keys} onValue={setKeys} check={keysCheck(INS_DEFAULT)} examples={[{ value: INS_DEFAULT, label: "Q7" }, { value: "50, 30, 70, 20, 40, 35", label: "Q8: insert 35" }]} />}
      predict={{ question: "Keys 45, 25, 65, 15, 35, 55. Where does 55 land?", context: "Keys 45, 25, 65, 15, 35, 55 are inserted in this order into an empty BST.", options: ["Left child of 65", "Right child of 45", "Right child of 35"], answer: 0, explain: "55 > 45 → right to 65; 55 < 65 → left, which is NULL, so 55 lands there." }}
      challenges={[
        { kind: "choice", prompt: "Preorder of this tree is…", context: "Keys 45, 25, 65, 15, 35, 55 are inserted in this order into an empty BST.", options: ["45 25 15 35 65 55", "15 25 35 45 55 65", "15 35 25 55 65 45"], answer: 0, explain: "Node, left, right: 45, then 25 15 35, then 65 55.", hint: "Read the variables on the last step.", proof: '[data-proof="vars"]' },
        { kind: "choice", prompt: "Insert 35 into 50 (30 (20, 40), 70). Where does it go?", context: "50 (30 (20, 40), 70) is a BST. X (L, R) means node X with left child L and right child R.", options: ["Left child of 40", "Right child of 30", "Left child of 70"], answer: 0, explain: "50 → 30 → 40 → 40.left is NULL, so 35 becomes the left child of 40.", hint: "Pick the Q8 chip.", proof: '[data-proof="tree"]' },
        { kind: "choice", prompt: "Each insertion takes…", context: "h is the height of the BST (the number of edges on its longest root-to-leaf path).", options: ["O(h)", "O(1)", "O(n²)"], answer: 0, explain: "The new key follows one path from the root down to a NULL child.", hint: "Count the amber edges on one insert.", proof: '[data-proof="tree"]' },
        { kind: "choice", prompt: "Keys 10, 20, 30, 40 inserted in this order give a tree of height…", context: "The keys go into an empty BST. Height counts edges, not nodes.", options: ["3 (a chain)", "2", "1"], answer: 0, explain: "Each key is larger than all before it, so each goes right of the last: a chain with 3 edges. Sorted input makes the BST as slow as a linked list.", hint: "Type 10, 20, 30, 40 and read the Cost line.", proof: '[data-proof="idea"]' },
      ]}
    />
  );
}

/* ================================================================= 5. BST queries: max, LCA, kth smallest */

type QMode = "max" | "lca" | "kth";
const MAX_CODE = 'findMax(node):\n    if node == NULL: return "empty tree"\n    if node.right == NULL: return node.data\n    return findMax(node.right)';
const LCA_CODE = "lca(node, p, q):\n    while node != NULL:\n        if p < node.data and q < node.data: node = node.left\n        else if p > node.data and q > node.data: node = node.right\n        else: return node\n    return NULL";
const KTH_CODE = "count = 0; result = NULL\ninorder(node):\n    if node == NULL or result != NULL: return\n    inorder(node.left)\n    count = count + 1\n    if count == k: result = node.data; return\n    inorder(node.right)";
const Q_DEFAULT: Record<QMode, string> = { max: "50, 30, 70, 60, 80", lca: "20, 10, 30, 5, 15", kth: "50, 30, 70, 20, 40" };
type QS = { path: number[]; cur: number | null; answer: number | null; counted: number[]; fail?: boolean };

function queryFrames(mode: QMode, t: TreeT, p: number, q: number, k: number): Frame<QS>[] {
  const frames: Frame<QS>[] = [];
  const v = (id: number | null) => valOf(t, id);
  if (t.root == null) return [{ line: 1, caption: "The tree is empty.", vars: [], state: { path: [], cur: null, answer: null, counted: [], fail: true } }];
  if (mode === "max") {
    const path: number[] = [];
    let cur: number = t.root;
    for (;;) {
      path.push(cur);
      const r = t.nodes[cur].r;
      if (r == null) {
        frames.push({ line: [0, 2], caption: `${v(cur)}.right is NULL, so ${v(cur)} is the rightmost node: maximum ${v(cur)}.`, why: `Nothing is larger than ${v(cur)}: its left subtree holds only smaller keys${path.length > 1 ? `, and every node we passed (${names(t, path.slice(0, -1))}) is smaller too, because we went right from each of them` : ""}.`, vars: [["node", v(cur)], ["node.right", "NULL"]], state: { path: [...path], cur, answer: cur, counted: [] } });
        return frames;
      }
      frames.push({ line: [0, 2, 3], caption: `${v(cur)}.right is ${v(r)}, not NULL: findMax(${v(r)}). Larger values are always to the right.`, why: `${v(r)} > ${v(cur)}, so ${v(cur)} cannot be the maximum, and its left subtree is even smaller. Only the right side can hold the answer.`, vars: [["node", v(cur)], ["node.right", v(r)]], state: { path: [...path], cur, answer: null, counted: [] } });
      cur = r;
    }
  }
  if (mode === "lca") {
    const path: number[] = [];
    let node: number | null = t.root;
    frames.push({ line: 0, caption: `lca(root ${v(node)}, ${p}, ${q}).`, vars: [["node", v(node)], ["p", p], ["q", q]], state: { path: [], cur: node, answer: null, counted: [] } });
    while (node != null) {
      path.push(node);
      const d = t.nodes[node].v as number;
      if (p < d && q < d) {
        const next: number | null = t.nodes[node].l;
        frames.push({ line: [1, 2], caption: `${p} and ${q} are both < ${d}: go left to ${v(next)}.`, why: `Both values live in ${d}'s left subtree. ${d} is a common ancestor, but not the lowest: the left child is also above both of them.`, vars: [["node", v(next)], ["p", p], ["q", q]], state: { path: [...path], cur: next, answer: null, counted: [] } });
        node = next;
      } else if (p > d && q > d) {
        const next: number | null = t.nodes[node].r;
        frames.push({ line: [1, 3], caption: `${p} and ${q} are both > ${d}: go right to ${v(next)}.`, why: `Both values live in ${d}'s right subtree. ${d} is a common ancestor, but not the lowest: the right child is also above both of them.`, vars: [["node", v(next)], ["p", p], ["q", q]], state: { path: [...path], cur: next, answer: null, counted: [] } });
        node = next;
      } else {
        frames.push({
          line: [1, 4],
          caption: `${Math.min(p, q)} ≤ ${d} ≤ ${Math.max(p, q)}: ${d} splits them, so LCA = ${d}.`,
          why:
            p === d || q === d
              ? `${d} is one of the two values itself, and the other lies below it. A node counts as its own ancestor, and no lower node is above ${d}, so ${d} is the LCA.`
              : `${Math.min(p, q)} is in ${d}'s left subtree and ${Math.max(p, q)} in its right. Any node lower down sits on only one side, so it cannot be above both: ${d} is the lowest common ancestor.`,
          vars: [["node", d], ["p", p], ["q", q]], state: { path: [...path], cur: node, answer: node, counted: [] } });
        return frames;
      }
    }
    frames.push({ line: 5, caption: "node is NULL: return NULL.", why: "The walk left the tree without a split, which only happens if the values are not both in the tree.", vars: [["node", "NULL"], ["p", p], ["q", q]], state: { path, cur: null, answer: null, counted: [], fail: true } });
    return frames;
  }
  // kth smallest
  let count = 0;
  let result: number | null = null;
  const counted: number[] = [];
  frames.push({ line: 0, caption: `count = 0; result = NULL. Inorder visits the values in increasing order; stop at visit ${k}.`, why: "Because inorder visits keys smallest first, a node's visit number is exactly its rank. No sorting and no extra array are needed.", vars: [["k", k], ["count", 0], ["result", "NULL"]], state: { path: [], cur: null, answer: null, counted: [] } });
  const go = (id: number | null) => {
    if (id == null || result != null) return;
    go(t.nodes[id].l);
    if (result != null) return;
    count++;
    counted.push(id);
    if (count === k) {
      result = id;
      frames.push({ line: [4, 5], caption: `Visit ${v(id)}: count = ${count} == k, so result = ${v(id)}. Stop.`, why: `Exactly ${k - 1} smaller key${k - 1 === 1 ? " was" : "s were"} visited before ${v(id)}, so it is the ${ord(k)} smallest. Everything not yet visited is larger, so the walk can stop early.`, vars: [["k", k], ["count", count], ["result", v(id)]], state: { path: [], cur: id, answer: id, counted: [...counted] } });
      return;
    }
    frames.push({ line: [3, 4, 5], caption: `Visit ${v(id)} (after its left subtree): count = ${count}, not ${k} yet.`, why: `Inorder reaches ${v(id)} only after every smaller key has been visited, so ${v(id)} is the ${ord(count)} smallest. The answer is bigger, so the walk continues.`, vars: [["k", k], ["count", count], ["result", "NULL"]], state: { path: [], cur: id, answer: null, counted: [...counted] } });
    go(t.nodes[id].r);
  };
  go(t.root);
  if (result == null) frames.push({ line: 2, caption: `The tree has only ${count} values, so there is no ${ord(k)} smallest.`, why: "Inorder visited every node and the count never reached k.", vars: [["k", k], ["count", count], ["result", "NULL"]], state: { path: [], cur: null, answer: null, counted: [...counted], fail: true } });
  return frames;
}

const pqCheck = (text: string) => {
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length !== 2 || parts.some((x) => !/^\d+$/.test(x))) return "Type two whole numbers, like 5, 15.";
  if (parts.some((x) => Number(x) > 99)) return "Use numbers from 0 to 99.";
  return null;
};

export function BstQueriesDemo() {
  const [mode, setMode] = useState<QMode>("max");
  const [keys, setKeys] = useState(Q_DEFAULT.max);
  const [pq, setPq] = useState("5, 15");
  const [k, setK] = useState(3);
  const tree = useMemo(() => bstFrom(toNums(keys)), [keys]);
  const [p, q] = toNums(pq);
  const frames = useMemo(() => queryFrames(mode, tree, p, q, k), [mode, tree, p, q, k]);
  const choose = (m: QMode) => {
    setMode(m);
    setKeys(Q_DEFAULT[m]);
    setPq("5, 15");
    setK(3);
  };
  const values = Object.values(tree.nodes).map((node) => node.v as number);
  return (
    <AlgoDemo
      topicId="dtrees"
      conceptId="daa-t-queries"
      title="BST queries: maximum, lowest common ancestor, kth smallest"
      caption="All three queries use the BST ordering instead of searching every node. Maximum: larger keys are always to the right, so keep going right. LCA: follow p and q down together until they must go different ways. Kth smallest: inorder visits keys in ascending order, so count the visits until the count reaches k."
      idea={
        mode === "max"
          ? {
              idea: "In a BST every right child is larger than its parent, so the largest key is found by going right until there is no right child. (The minimum is the mirror image: go left.)",
              correct: "A node with a right child cannot be the maximum, because that child is bigger. The node where the walk stops has only smaller keys on its left, and every node above it on the path is smaller too (we went right from each), so it beats every key in the tree.",
              cost: "One path down the right edge: O(h). No other node is ever looked at.",
            }
          : mode === "lca"
            ? {
                idea: "While p and q are on the same side of a node, both lie in that subtree, so a lower common ancestor exists there. The first node where they go different ways (or that equals one of them) is the lowest common ancestor.",
                correct: "Every ancestor of both p and q lies on the shared part of their root paths. The BST rule tells us that the shared part ends exactly at the first node with min(p, q) ≤ node ≤ max(p, q): below it, the paths to p and q separate.",
                cost: "One walk down from the root: O(h). p and q are never searched separately.",
              }
            : {
                idea: "Inorder visits the keys of a BST in ascending order, so the kth node it visits is the kth smallest. Just count visits and stop at k.",
                correct: "Inorder prints the left subtree (all smaller keys), then the node, then the right subtree (all larger keys). So when a node is visited, every smaller key has already been counted, and the visit number equals the rank.",
                cost: "The walk first goes down about h nodes to reach the smallest key, then makes k visits and stops: O(h + k), not O(n).",
              }
      }
      code={mode === "max" ? MAX_CODE : mode === "lca" ? LCA_CODE : KTH_CODE}
      codeLabel={mode === "max" ? "Pseudocode (Q11)" : mode === "lca" ? "Pseudocode (Q14)" : "Pseudocode (Q15)"}
      frames={frames}
      runKey={`${mode}|${keys}|${pq}|${k}`}
      isDefault={keys === Q_DEFAULT[mode] && pq === "5, 15" && k === 3}
      headline={mode === "max" ? "findMax(root)" : mode === "lca" ? `lca(${p}, ${q})` : `k = ${k}: the ${ord(k)} smallest`}
      render={(f) => {
        const s = f.state;
        const tones: Record<number, Tone | undefined> = {};
        const edges: Record<number, Tone | undefined> = {};
        s.path.forEach((id, i) => {
          tones[id] = "look";
          if (i > 0) edges[id] = "look";
        });
        s.counted.forEach((id) => (tones[id] = "main"));
        if (s.cur != null && s.answer == null) tones[s.cur] = "look";
        if (s.answer != null) tones[s.answer] = "ok";
        const tags: TTag[] = [];
        if (mode === "lca") {
          Object.values(tree.nodes).forEach((node) => {
            if (node.v === p) tags.push({ id: node.id, label: "p", tone: "alt", below: true });
            if (node.v === q) tags.push({ id: node.id, label: "q", tone: "alt2", below: true });
          });
        }
        if (mode === "kth") s.counted.forEach((id, i) => tags.push({ id, label: `#${i + 1}`, tone: id === s.answer ? "ok" : "main", below: true }));
        return (
          <>
            <DzTree tree={tree} tones={tones} edges={edges} tags={tags} label="BST" />
            {s.answer != null ? <DzResult>{mode === "max" ? "maximum" : mode === "lca" ? "LCA" : `${ord(k)} smallest`} = <b>{tree.nodes[s.answer].v}</b></DzResult> : s.fail ? <DzResult state="bad">No answer</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Query" value={mode} onChange={choose} options={[{ value: "max", label: "Maximum (Q11)" }, { value: "lca", label: "LCA (Q14)" }, { value: "kth", label: "Kth smallest (Q15)" }]} />
          <TryOwn label="BST keys, inserted in this order (1 to 9 numbers)" value={keys} onValue={setKeys} check={keysCheck(Q_DEFAULT[mode])} examples={[{ value: Q_DEFAULT[mode] }]} />
          {mode === "lca" ? <TryOwn label="p and q (two values in the tree)" value={pq} onValue={setPq} check={(text) => pqCheck(text) ?? (toNums(text).every((x) => values.includes(x)) ? null : "Pick two values that are in the tree.")} examples={[{ value: "5, 15" }]} /> : null}
          {mode === "kth" ? <TryOwn label={`k (1 to ${Math.max(1, values.length)})`} value={String(k)} onValue={(t) => setK(Number(t))} check={numCheck(1, Math.max(1, values.length), "k")} maxLength={1} inputMode="numeric" examples={[{ value: "3", label: "k = 3" }]} /> : null}
        </>
      }
      predict={{ question: "Where is the maximum of a BST?", options: ["The rightmost node", "The root", "The leftmost node"], answer: 0, explain: "Every right child is larger, so keep going right until there is no right child." }}
      challenges={[
        { kind: "choice", prompt: "Maximum of 50 (30, 70 (60, 80))?", context: "This is a BST. X (L, R) means node X with left child L and right child R.", options: ["80", "70", "60"], answer: 0, explain: "50 → 70 → 80, whose right is NULL.", hint: "Play Maximum.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "lca(5, 15) in 20 (10 (5, 15), 30)?", context: "lca(p, q) is the lowest common ancestor: the lowest node that has both p and q in its subtree. X (L, R) means node X with left child L and right child R.", options: ["10", "20", "5"], answer: 0, explain: "Both < 20 → go to 10; 5 < 10 < 15, so 10 splits them.", hint: "Choose LCA.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "3rd smallest in 50 (30 (20, 40), 70)?", context: "This is a BST. X (L, R) means node X with left child L and right child R.", options: ["40", "30", "50"], answer: 0, explain: "Inorder visits 20, 30, 40, …: the 3rd visit is 40.", hint: "Choose Kth smallest with k = 3.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Why is 20 the LCA of 15 and 25 in 20 (10 (5, 15), 30 (25))?", context: "LCA is the lowest common ancestor: the lowest node that has both values in its subtree. X (L, R) means node X with left child L and right child R. 30 (25) means 30 has one child, 25.", options: ["15 < 20 < 25: they lie on different sides of 20", "20 is the root", "20 is the larger of 15 and 25"], answer: 0, explain: "15 is in 20's left subtree and 25 in its right, so no node below 20 is above both. The root is the LCA here only because it is the split point.", hint: "Choose LCA and read Why it works.", proof: '[data-proof="idea"]' },
      ]}
    />
  );
}
