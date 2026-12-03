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
    if (t.root == null) return [{ line: 0, caption: "root is NULL: nothing to print.", vars: vars("–"), state: snap(null) }];
    stack.push(t.root);
    frames.push({ line: [0, 1], caption: `push the root ${v(t.root)}.`, vars: vars("–"), state: snap(null) });
    while (stack.length) {
      const id = stack.pop() as number;
      out.push(id);
      frames.push({ line: [2, 3, 4], caption: `pop ${v(id)} and print it → ${names(t, out)}.`, vars: vars(v(id)), state: snap(id) });
      const { l, r } = t.nodes[id];
      if (r != null) stack.push(r);
      if (l != null) stack.push(l);
      frames.push({
        line: [5, 6],
        caption: l != null && r != null ? `push ${v(r)} (right) then ${v(l)} (left): ${v(l)} is on top, so the left side comes next.` : l != null || r != null ? `push its only child ${v(l ?? r)}.` : `${v(id)} is a leaf: nothing to push.`,
        vars: vars(v(id)),
        state: snap(id),
      });
    }
    frames.push({ line: 2, caption: `The stack is empty: preorder = ${names(t, out)}.`, vars: vars("–"), state: snap(null) });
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
    frames.push({ line: [0, 1, 2], caption: `${fn}(${v(id)}): not NULL, so first go left${l == null ? " (NULL, returns at once)" : ` to ${v(l)}`}.`, vars: vars(v(id)), state: snap(id) });
    go(l);
    if (mode === "in") {
      out.push(id);
      frames.push({ line: 3, caption: `Back at ${v(id)} after its left subtree: print ${v(id)} → ${names(t, out)}.${r != null ? ` Then go right to ${v(r)}.` : ""}`, vars: vars(v(id)), state: snap(id) });
      go(r);
    } else {
      if (r != null) frames.push({ line: 3, caption: `Left of ${v(id)} is done; now go right to ${v(r)}.`, vars: vars(v(id)), state: snap(id) });
      go(r);
      out.push(id);
      frames.push({ line: 4, caption: `Both subtrees of ${v(id)} are done: print ${v(id)} → ${names(t, out)}.`, vars: vars(v(id)), state: snap(id) });
    }
    calls.pop();
  };
  go(t.root);
  frames.push({ line: -1, caption: `All calls have returned: ${fn} = ${names(t, out)}.`, vars: vars("–"), state: snap(null) });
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
      caption="Pick an order. The amber node is being visited, green nodes are printed, and the output line fills in. Preorder runs with an explicit stack (right pushed before left); inorder and postorder show their recursive call stack."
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
      predict={{ question: "Iterative preorder pops A and pushes its children. Which child is pushed first?", options: ["C (the right child)", "B (the left child)"], answer: 0, explain: "Right is pushed before left so that left is on top and is processed first." }}
      challenges={[
        { kind: "choice", prompt: "Preorder of A (B (D, E), C)?", options: ["A B D E C", "D B E A C", "D E B C A"], answer: 0, explain: "Node, left, right: A, then B's subtree (B D E), then C.", hint: "Play Preorder on the Q3 tree.", proof: '[data-proof="output"]' },
        { kind: "choice", prompt: "Inorder of A (B (D, E), C)?", options: ["D B E A C", "A B D E C", "D E B C A"], answer: 0, explain: "Left, node, right: D B E, then A, then C.", hint: "Choose Inorder.", proof: '[data-proof="output"]' },
        { kind: "choice", prompt: "Postorder of A (B (D, E), C)?", options: ["D E B C A", "D B E A C", "A B D E C"], answer: 0, explain: "Left, right, node: D E B, then C, then A last.", hint: "Choose Postorder.", proof: '[data-proof="output"]' },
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
    frames.push({ line: 1, caption: `The tree is empty: ${fn}(NULL) = ${show(empty)}.`, vars: [["node", "NULL"], [fn, empty]], state: { cur: null, done: {} } });
    return frames;
  }
  const go = (id: number | null): number => {
    if (id == null) return empty;
    const { l, r } = t.nodes[id];
    const a = go(l);
    const b = go(r);
    let res: number;
    let caption: string;
    let line: number[];
    if (mode === "height") {
      res = 1 + Math.max(a, b);
      caption = `height(${v(id)}) = 1 + max(${l == null ? "NULL −1" : `${v(l)}: ${show(a)}`}, ${r == null ? "NULL −1" : `${v(r)}: ${show(b)}`}) = ${res}.${l == null && r == null ? " A leaf has height 0." : ""}`;
      line = [0, 2];
    } else if (l == null && r == null) {
      res = 1;
      caption = `countLeaves(${v(id)}): no children, so it is a leaf → 1.`;
      line = [0, 2];
    } else {
      res = a + b;
      caption = `countLeaves(${v(id)}) = ${l == null ? "0 (NULL)" : `${a} (${v(l)})`} + ${r == null ? "0 (NULL)" : `${b} (${v(r)})`} = ${res}.`;
      line = [0, 3];
    }
    done[id] = res;
    frames.push({ line, caption, vars: [["node", v(id)], [fn, res]], state: { cur: id, done: { ...done } } });
    return res;
  };
  const total = go(t.root);
  const leaves = Object.keys(t.nodes).map(Number).filter((id) => t.nodes[id].l == null && t.nodes[id].r == null);
  frames.push({
    line: -1,
    caption: mode === "height" ? `Root ${v(t.root)} (no parent) has height ${total}. Leaves (no children): ${leaves.map((id) => v(id)).join(", ")}.` : `Total: ${total} leaf node${total === 1 ? "" : "s"} (${leaves.map((id) => v(id)).join(", ")}).`,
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
      caption={mode === "height" ? "Each node shows its height once both children are known: 1 + the larger child height, with NULL as −1. Leaves get 0; the root's value is the height of the tree." : "Each node shows its leaf count once both children are known: a leaf counts 1, NULL counts 0, and any other node adds its two children."}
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
      predict={first === "height" ? { question: "Root 1 with left child 2, which has left child 3. What is the height?", options: ["2", "3", "1"], answer: 0, explain: "Height counts edges: 1 → 2 → 3 is two edges. height(3) = 0, height(2) = 1, height(1) = 2." } : { question: "How many leaves has 45 (25 (15, 35), 65 (55, NULL))?", options: ["3", "2", "4"], answer: 0, explain: "15, 35 and 55 have no children; 65 has one child, so it is not a leaf." }}
      challenges={
        first === "height"
          ? [
              { kind: "choice", prompt: "What is the height of a single node?", options: ["0", "1", "−1"], answer: 0, explain: "1 + max(−1, −1) = 0: no edges below it.", hint: "Watch the leaf at the bottom.", proof: '[data-proof="tree"]' },
              { kind: "choice", prompt: "Height of an empty tree?", options: ["−1", "0", "1"], answer: 0, explain: "height(NULL) returns −1, so a single node comes out as 0.", hint: "Read the first code line.", proof: '[data-proof="code"]' },
              { kind: "choice", prompt: "In A (B (D, E), C), which nodes are leaves?", options: ["D, E and C", "B and C", "Only C"], answer: 0, explain: "A leaf is a node with no children.", hint: "Pick the Q3 tree.", proof: '[data-proof="terms"]' },
            ]
          : [
              { kind: "choice", prompt: "countLeaves(25) in the Q12 tree is…", options: ["2", "1", "3"], answer: 0, explain: "1 (15) + 1 (35) = 2.", hint: "Step until 25 gets its number.", proof: '[data-proof="tree"]' },
              { kind: "choice", prompt: "countLeaves(65), where 65 has only a left child 55?", options: ["1", "2", "0"], answer: 0, explain: "1 (55) + 0 (NULL) = 1.", hint: "Look at 65's number.", proof: '[data-proof="tree"]' },
              { kind: "choice", prompt: "What does countLeaves(NULL) return?", options: ["0", "1", "−1"], answer: 0, explain: "An empty subtree has no leaves. (Height uses −1; leaf counting uses 0.)", hint: "Read the code.", proof: '[data-proof="code"]' },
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
  frames.push({ line: 0, caption: `cur = root (${valOf(t, cur)}).`, vars: [["x", x], ["cur", valOf(t, cur)], ["steps", 0]], state: { path: [], cur, found: null } });
  while (cur != null) {
    path.push(cur);
    const v = t.nodes[cur].v as number;
    if (x === v) {
      frames.push({ line: [1, 2], caption: `${x} == ${v}: found, return true.`, vars: [["x", x], ["cur", v], ["steps", path.length]], state: { path: [...path], cur, found: true } });
      return frames;
    }
    const next: number | null = x < v ? t.nodes[cur].l : t.nodes[cur].r;
    frames.push({ line: x < v ? [1, 3] : [1, 4], caption: `${x} ${x < v ? "<" : ">"} ${v}: go ${x < v ? "left" : "right"}${next == null ? " → NULL" : ` to ${t.nodes[next].v}`}.`, vars: [["x", x], ["cur", valOf(t, next)], ["steps", path.length]], state: { path: [...path], cur: next, found: null } });
    cur = next;
  }
  frames.push({ line: [1, 5], caption: `cur is NULL: ${x} is not in the tree, return false.`, vars: [["x", x], ["cur", "NULL"], ["steps", path.length]], state: { path: [...path], cur: null, found: false } });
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
      caption="Every left subtree is smaller and every right subtree is larger, so each comparison picks one side. The path lights up amber until x is found (green) or the walk falls off to NULL (red). Inorder of the same tree comes out sorted."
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
      predict={{ question: "Searching for 60 in 50 (30 (20, 40), 70 (60, 80)): which way first?", options: ["Right, because 60 > 50", "Left", "It checks both sides"], answer: 0, explain: "Larger values are in the right subtree, so the left side can be skipped." }}
      challenges={[
        { kind: "choice", prompt: "The path to 60 is…", options: ["50 → 70 → 60", "50 → 30 → 60", "50 → 60"], answer: 0, explain: "60 > 50 → right to 70; 60 < 70 → left to 60: found.", hint: "Play the search to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Which traversal of this BST prints the values in ascending order?", options: ["Inorder", "Preorder", "Postorder"], answer: 0, explain: "Left subtree, node, right subtree: smaller values always come first.", hint: "Read the line under the tree.", proof: '[data-proof="inorder"]' },
        { kind: "choice", prompt: "Searching for 35 ends how?", options: ["At NULL: not found", "Found at 30", "Found at 40"], answer: 0, explain: "50 → 30 → 40 → 40.left is NULL, so return false.", hint: "Pick the x = 35 chip.", proof: '[data-proof="tree"]' },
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
      frames.push({ line: [0, 1], caption: `Insert ${x}: root is NULL, so ${x} becomes the root.`, vars: [["x", x], ["cur", "–"], ["parent", "–"]], state: { tree: cloneTree(t), x, path: [], landed: id, dup: false, done: false } });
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
      frames.push({ line: x < v ? [3, 4, 5] : [3, 4, 6], caption: `Insert ${x}: ${x} ${x < v ? "<" : ">"} ${v}, so go ${x < v ? "left" : "right"}${next == null ? " → NULL" : ` to ${t.nodes[next].v}`}.`, vars: [["x", x], ["cur", valOf(t, next)], ["parent", v]], state: { tree: cloneTree(t), x, path: [...path], landed: null, dup: false, done: false } });
      cur = next;
    }
    if (dup) {
      frames.push({ line: [3, 4, 7], caption: `Insert ${x}: ${x} is already in the tree, so it is not inserted (duplicate).`, vars: [["x", x], ["cur", x], ["parent", x]], state: { tree: cloneTree(t), x, path: [...path], landed: null, dup: true, done: false } });
      continue;
    }
    const pv = t.nodes[parent].v as number;
    const id = bstInsert(t, x) as number;
    frames.push({ line: x < pv ? [3, 8] : [3, 9], caption: `cur is NULL: ${x} becomes the ${x < pv ? "left" : "right"} child of ${pv}.`, vars: [["x", x], ["cur", "NULL"], ["parent", pv]], state: { tree: cloneTree(t), x, path: [...path], landed: id, dup: false, done: false } });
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
  frames.push({ line: -1, caption: `All keys inserted. Inorder ${order.join(" ")} is sorted; preorder ${pre.join(" ")}.`, vars: [["inorder", order.join(" ")], ["preorder", pre.join(" ")]], state: { tree: cloneTree(t), x: null, path: [], landed: null, dup: false, done: true } });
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
      caption="Each new key starts at the root and goes left when smaller, right when larger (the amber path), remembering the parent. Where the path reaches NULL it lands as a new green leaf. At the end, inorder prints the keys sorted."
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
      predict={{ question: "Keys 45, 25, 65, 15, 35, 55. Where does 55 land?", options: ["Left child of 65", "Right child of 45", "Right child of 35"], answer: 0, explain: "55 > 45 → right to 65; 55 < 65 → left, which is NULL, so 55 lands there." }}
      challenges={[
        { kind: "choice", prompt: "Preorder of the Q7 tree is…", options: ["45 25 15 35 65 55", "15 25 35 45 55 65", "15 35 25 55 65 45"], answer: 0, explain: "Node, left, right: 45, then 25 15 35, then 65 55.", hint: "Read the variables on the last step.", proof: '[data-proof="vars"]' },
        { kind: "choice", prompt: "Insert 35 into 50 (30 (20, 40), 70). Where does it go?", options: ["Left child of 40", "Right child of 30", "Left child of 70"], answer: 0, explain: "50 → 30 → 40 → 40.left is NULL, so 35 becomes the left child of 40.", hint: "Pick the Q8 chip.", proof: '[data-proof="tree"]' },
        { kind: "choice", prompt: "Each insertion takes…", options: ["O(h)", "O(1)", "O(n²)"], answer: 0, explain: "The new key follows one path from the root down to a NULL child.", hint: "Count the amber edges on one insert.", proof: '[data-proof="tree"]' },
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
        frames.push({ line: [0, 2], caption: `${v(cur)}.right is NULL, so ${v(cur)} is the rightmost node: maximum ${v(cur)}.`, vars: [["node", v(cur)], ["node.right", "NULL"]], state: { path: [...path], cur, answer: cur, counted: [] } });
        return frames;
      }
      frames.push({ line: [0, 2, 3], caption: `${v(cur)}.right is ${v(r)}, not NULL: findMax(${v(r)}). Larger values are always to the right.`, vars: [["node", v(cur)], ["node.right", v(r)]], state: { path: [...path], cur, answer: null, counted: [] } });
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
        frames.push({ line: [1, 2], caption: `${p} and ${q} are both < ${d}: go left to ${v(next)}.`, vars: [["node", v(next)], ["p", p], ["q", q]], state: { path: [...path], cur: next, answer: null, counted: [] } });
        node = next;
      } else if (p > d && q > d) {
        const next: number | null = t.nodes[node].r;
        frames.push({ line: [1, 3], caption: `${p} and ${q} are both > ${d}: go right to ${v(next)}.`, vars: [["node", v(next)], ["p", p], ["q", q]], state: { path: [...path], cur: next, answer: null, counted: [] } });
        node = next;
      } else {
        frames.push({ line: [1, 4], caption: `${Math.min(p, q)} ≤ ${d} ≤ ${Math.max(p, q)}: ${d} splits them, so LCA = ${d}.`, vars: [["node", d], ["p", p], ["q", q]], state: { path: [...path], cur: node, answer: node, counted: [] } });
        return frames;
      }
    }
    frames.push({ line: 5, caption: "node is NULL: return NULL.", vars: [["node", "NULL"], ["p", p], ["q", q]], state: { path, cur: null, answer: null, counted: [], fail: true } });
    return frames;
  }
  // kth smallest
  let count = 0;
  let result: number | null = null;
  const counted: number[] = [];
  frames.push({ line: 0, caption: `count = 0; result = NULL. Inorder visits the values in increasing order; stop at visit ${k}.`, vars: [["k", k], ["count", 0], ["result", "NULL"]], state: { path: [], cur: null, answer: null, counted: [] } });
  const go = (id: number | null) => {
    if (id == null || result != null) return;
    go(t.nodes[id].l);
    if (result != null) return;
    count++;
    counted.push(id);
    if (count === k) {
      result = id;
      frames.push({ line: [4, 5], caption: `Visit ${v(id)}: count = ${count} == k, so result = ${v(id)}. Stop.`, vars: [["k", k], ["count", count], ["result", v(id)]], state: { path: [], cur: id, answer: id, counted: [...counted] } });
      return;
    }
    frames.push({ line: [3, 4, 5], caption: `Visit ${v(id)} (after its left subtree): count = ${count}, not ${k} yet.`, vars: [["k", k], ["count", count], ["result", "NULL"]], state: { path: [], cur: id, answer: null, counted: [...counted] } });
    go(t.nodes[id].r);
  };
  go(t.root);
  if (result == null) frames.push({ line: 2, caption: `The tree has only ${count} values, so there is no ${ord(k)} smallest.`, vars: [["k", k], ["count", count], ["result", "NULL"]], state: { path: [], cur: null, answer: null, counted: [...counted], fail: true } });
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
      caption="Maximum: keep going right. LCA: follow p and q down together until they split. Kth smallest: walk inorder (smallest first) and count the visits until the count reaches k."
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
        { kind: "choice", prompt: "Maximum of 50 (30, 70 (60, 80))?", options: ["80", "70", "60"], answer: 0, explain: "50 → 70 → 80, whose right is NULL.", hint: "Play Maximum.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "lca(5, 15) in 20 (10 (5, 15), 30)?", options: ["10", "20", "5"], answer: 0, explain: "Both < 20 → go to 10; 5 < 10 < 15, so 10 splits them.", hint: "Choose LCA.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "3rd smallest in 50 (30 (20, 40), 70)?", options: ["40", "30", "50"], answer: 0, explain: "Inorder visits 20, 30, 40, …: the 3rd visit is 40.", hint: "Choose Kth smallest with k = 3.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}
