/**
 * Shared simulator and code parts for Computer Programming topics 4 to 8.
 * No real Python runs in the browser. This understands a small, exam-sized part of Python:
 * variables, str/int/float/bool, + - * / // % **, == != < > <= >=, and/or/not, print(), input(),
 * int(), float(), str(), type(), and if/elif/else blocks with indentation. Errors use Python's own wording.
 */

import { highlightLine, highlightPy } from "./shared/syntax";
import { useEffect, useRef, useState, type ReactNode } from "react";

/* ================================================================ values */

export type PyValue =
  | { t: "str"; v: string }
  | { t: "int"; v: number }
  | { t: "float"; v: number }
  | { t: "bool"; v: boolean }
  | { t: "type"; v: string }
  | { t: "none"; v: null };

export class PyError extends Error {}
class NeedInput extends Error {}
class StepLimit extends Error {}

export const typeName = (x: PyValue) => (x.t === "none" ? "NoneType" : x.t);

export function fmt(x: PyValue): string {
  switch (x.t) {
    case "str":
      return x.v;
    case "int":
      return String(x.v);
    case "bool":
      return x.v ? "True" : "False";
    case "float":
      return Number.isInteger(x.v) && Math.abs(x.v) < 1e16 ? x.v.toFixed(1) : String(x.v);
    case "type":
      return `<class '${x.v}'>`;
    default:
      return "None";
  }
}

/** How a value is written in code: strings keep their quotes. */
export const repr = (x: PyValue) => (x.t === "str" ? `"${x.v}"` : fmt(x));

export const truthy = (x: PyValue) => {
  if (x.t === "bool") return x.v;
  if (x.t === "int" || x.t === "float") return x.v !== 0;
  if (x.t === "str") return x.v.length > 0;
  return x.t !== "none";
};

const int = (v: number): PyValue => ({ t: "int", v });
const float = (v: number): PyValue => ({ t: "float", v });
const bool = (v: boolean): PyValue => ({ t: "bool", v });
const str = (v: string): PyValue => ({ t: "str", v });

function numOf(x: PyValue): { t: "int" | "float"; v: number } | null {
  if (x.t === "int" || x.t === "float") return { t: x.t, v: x.v };
  if (x.t === "bool") return { t: "int", v: x.v ? 1 : 0 };
  return null;
}

function arith(op: string, a: PyValue, b: PyValue): PyValue {
  const x = numOf(a);
  const y = numOf(b);
  if (x && y) {
    const isFloat = x.t === "float" || y.t === "float";
    const make = (v: number) => (isFloat ? float(v) : int(v));
    switch (op) {
      case "+":
        return make(x.v + y.v);
      case "-":
        return make(x.v - y.v);
      case "*":
        return make(x.v * y.v);
      case "/":
        if (y.v === 0) throw new PyError("ZeroDivisionError: division by zero");
        return float(x.v / y.v);
      case "//":
        if (y.v === 0) throw new PyError("ZeroDivisionError: integer division or modulo by zero");
        return make(Math.floor(x.v / y.v));
      case "%":
        if (y.v === 0) throw new PyError("ZeroDivisionError: integer division or modulo by zero");
        return make(x.v - y.v * Math.floor(x.v / y.v));
      case "**":
        if (!isFloat && y.v < 0) return float(x.v ** y.v);
        return make(x.v ** y.v);
    }
  }
  if (op === "+" && a.t === "str") {
    if (b.t === "str") return str(a.v + b.v);
    throw new PyError(`TypeError: can only concatenate str (not "${typeName(b)}") to str`);
  }
  if (op === "*" && a.t === "str" && (b.t === "int" || b.t === "bool")) return str(a.v.repeat(Math.max(0, numOf(b)!.v)));
  if (op === "*" && b.t === "str" && (a.t === "int" || a.t === "bool")) return str(b.v.repeat(Math.max(0, numOf(a)!.v)));
  if (op === "*" && (a.t === "str" || b.t === "str")) {
    const other = a.t === "str" ? b : a;
    throw new PyError(`TypeError: can't multiply sequence by non-int of type '${typeName(other)}'`);
  }
  throw new PyError(`TypeError: unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);
}

function compare(op: string, a: PyValue, b: PyValue): boolean {
  const x = numOf(a);
  const y = numOf(b);
  if (op === "==" || op === "!=") {
    let same: boolean;
    if (x && y) same = x.v === y.v;
    else if (a.t === "str" && b.t === "str") same = a.v === b.v;
    else same = a.t === b.t && a.v === b.v;
    return op === "==" ? same : !same;
  }
  let l: number | string;
  let r: number | string;
  if (x && y) [l, r] = [x.v, y.v];
  else if (a.t === "str" && b.t === "str") [l, r] = [a.v, b.v];
  else throw new PyError(`TypeError: '${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
  return op === "<" ? l < r : op === ">" ? l > r : op === "<=" ? l <= r : l >= r;
}

/* ================================================================ tokens */

type Token = { k: "num" | "str" | "name" | "op"; s: string; raw: string };
const TOKEN = /\s*(?:(\d+\.\d*|\.\d+|\d+)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(\*\*|\/\/|==|!=|<=|>=|[-+*/%()<>,=:]))/y;

function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < code.length) {
    if (!code.slice(index).trim()) break;
    TOKEN.lastIndex = index;
    const match = TOKEN.exec(code);
    if (!match) {
      if (/^\s*["']/.test(code.slice(index))) throw new PyError("SyntaxError: unterminated string literal");
      throw new PyError("SyntaxError: invalid syntax");
    }
    index = TOKEN.lastIndex;
    if (match[1] && /^[A-Za-z_]/.test(code.slice(index))) throw new PyError("SyntaxError: invalid decimal literal");
    if (match[1]) tokens.push({ k: "num", s: match[1], raw: match[1] });
    else if (match[2]) tokens.push({ k: "str", s: match[2].slice(1, -1), raw: match[2] });
    else if (match[3]) tokens.push({ k: "name", s: match[3], raw: match[3] });
    else tokens.push({ k: "op", s: match[4], raw: match[4] });
  }
  return tokens;
}

export function stripComment(line: string) {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "#") return line.slice(0, i);
  }
  return line;
}

/* ================================================================ expressions */

export type Node =
  | { id: number; kind: "lit"; value: PyValue; text: string }
  | { id: number; kind: "name"; name: string }
  | { id: number; kind: "call"; name: string; args: Node[] }
  | { id: number; kind: "bin"; op: string; left: Node; right: Node }
  | { id: number; kind: "unary"; op: "-" | "not"; arg: Node }
  | { id: number; kind: "cmp"; ops: string[]; items: Node[] }
  | { id: number; kind: "paren"; inner: Node };

let nextId = 1;
const KEYWORDS = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const CMP = new Set(["==", "!=", "<", ">", "<=", ">="]);

function parseExpression(tokens: Token[], start = 0): { node: Node; end: number } {
  let pos = start;
  const peek = () => tokens[pos];
  const isOp = (...ops: string[]) => peek()?.k === "op" && ops.includes(peek().s);
  const isWord = (word: string) => peek()?.k === "name" && peek().s === word;
  const make = <T extends Omit<Node, "id">>(node: T) => ({ ...node, id: nextId++ }) as unknown as Node;

  function primary(): Node {
    const token = tokens[pos++];
    if (!token) throw new PyError("SyntaxError: invalid syntax");
    if (token.k === "num") return make({ kind: "lit", value: token.s.includes(".") ? float(Number(token.s)) : int(Number(token.s)), text: token.raw });
    if (token.k === "str") return make({ kind: "lit", value: str(token.s), text: token.raw });
    if (token.k === "op" && token.s === "(") {
      const inner = orExpr();
      if (!isOp(")")) throw new PyError("SyntaxError: '(' was never closed");
      pos += 1;
      return make({ kind: "paren", inner });
    }
    if (token.k === "name") {
      if (token.s === "True" || token.s === "False") return make({ kind: "lit", value: bool(token.s === "True"), text: token.s });
      if (token.s === "None") return make({ kind: "lit", value: { t: "none", v: null }, text: "None" });
      if (KEYWORDS.has(token.s)) throw new PyError("SyntaxError: invalid syntax");
      if (isOp("(")) {
        pos += 1;
        const args: Node[] = [];
        while (!isOp(")")) {
          if (!peek()) throw new PyError("SyntaxError: '(' was never closed");
          args.push(orExpr());
          if (isOp(",")) pos += 1;
          else if (!isOp(")")) throw new PyError("SyntaxError: invalid syntax. Perhaps you forgot a comma?");
        }
        pos += 1;
        return make({ kind: "call", name: token.s, args });
      }
      return make({ kind: "name", name: token.s });
    }
    throw new PyError("SyntaxError: invalid syntax");
  }
  function power(): Node {
    const base = primary();
    if (isOp("**")) {
      pos += 1;
      return make({ kind: "bin", op: "**", left: base, right: unaryMinus() });
    }
    return base;
  }
  function unaryMinus(): Node {
    if (isOp("-")) {
      pos += 1;
      const arg = unaryMinus();
      if (arg.kind === "lit" && (arg.value.t === "int" || arg.value.t === "float")) {
        return make({ kind: "lit", value: { t: arg.value.t, v: -arg.value.v } as PyValue, text: `-${arg.text}` });
      }
      return make({ kind: "unary", op: "-", arg });
    }
    return power();
  }
  function term(): Node {
    let left = unaryMinus();
    while (isOp("*", "/", "//", "%")) {
      const op = tokens[pos++].s;
      left = make({ kind: "bin", op, left, right: unaryMinus() });
    }
    return left;
  }
  function sum(): Node {
    let left = term();
    while (isOp("+", "-")) {
      const op = tokens[pos++].s;
      left = make({ kind: "bin", op, left, right: term() });
    }
    return left;
  }
  function comparison(): Node {
    const first = sum();
    const ops: string[] = [];
    const items: Node[] = [first];
    while (peek()?.k === "op" && CMP.has(peek().s)) {
      ops.push(tokens[pos++].s);
      items.push(sum());
    }
    return ops.length ? make({ kind: "cmp", ops, items }) : first;
  }
  function notExpr(): Node {
    if (isWord("not")) {
      pos += 1;
      return make({ kind: "unary", op: "not", arg: notExpr() });
    }
    return comparison();
  }
  function andExpr(): Node {
    let left = notExpr();
    while (isWord("and")) {
      pos += 1;
      left = make({ kind: "bin", op: "and", left, right: notExpr() });
    }
    return left;
  }
  function orExpr(): Node {
    let left = andExpr();
    while (isWord("or")) {
      pos += 1;
      left = make({ kind: "bin", op: "or", left, right: andExpr() });
    }
    return left;
  }
  const node = orExpr();
  return { node, end: pos };
}

export function parseExpr(code: string): Node {
  const tokens = tokenize(code);
  const { node, end } = parseExpression(tokens);
  if (end !== tokens.length) throw new PyError("SyntaxError: invalid syntax");
  return node;
}

type Io = { read: () => string; write: (text: string) => void };

function callBuiltin(name: string, args: PyValue[], io: Io): PyValue {
  const one = () => {
    if (args.length !== 1) throw new PyError(`TypeError: ${name}() takes exactly one argument (${args.length} given)`);
    return args[0];
  };
  switch (name) {
    case "print":
      io.write(args.map(fmt).join(" "));
      return { t: "none", v: null };
    case "input":
      if (args.length) io.write(fmt(args[0]));
      return str(io.read());
    case "type":
      return { t: "type", v: typeName(one()) };
    case "str":
      return str(fmt(one()));
    case "int": {
      const x = one();
      const n = numOf(x);
      if (n) return int(Math.trunc(n.v));
      if (x.t === "str" && /^\s*[+-]?\d+\s*$/.test(x.v)) return int(parseInt(x.v, 10));
      throw new PyError(`ValueError: invalid literal for int() with base 10: '${x.t === "str" ? x.v : fmt(x)}'`);
    }
    case "float": {
      const x = one();
      const n = numOf(x);
      if (n) return float(n.v);
      if (x.t === "str" && /^\s*[+-]?(\d+\.?\d*|\.\d+)\s*$/.test(x.v)) return float(Number(x.v.trim()));
      throw new PyError(`ValueError: could not convert string to float: '${x.t === "str" ? x.v : fmt(x)}'`);
    }
    default:
      throw new PyError(`NameError: name '${name}' is not defined`);
  }
}

export function evaluate(node: Node, env: Record<string, PyValue>, io: Io): PyValue {
  switch (node.kind) {
    case "lit":
      return node.value;
    case "name":
      if (!(node.name in env)) throw new PyError(`NameError: name '${node.name}' is not defined`);
      return env[node.name];
    case "paren":
      return evaluate(node.inner, env, io);
    case "call":
      return callBuiltin(
        node.name,
        node.args.map((arg) => evaluate(arg, env, io)),
        io,
      );
    case "unary": {
      const value = evaluate(node.arg, env, io);
      if (node.op === "not") return bool(!truthy(value));
      const n = numOf(value);
      if (!n) throw new PyError(`TypeError: bad operand type for unary -: '${typeName(value)}'`);
      return n.t === "float" ? float(-n.v) : int(-n.v);
    }
    case "bin": {
      if (node.op === "and") {
        const left = evaluate(node.left, env, io);
        return truthy(left) ? evaluate(node.right, env, io) : left;
      }
      if (node.op === "or") {
        const left = evaluate(node.left, env, io);
        return truthy(left) ? left : evaluate(node.right, env, io);
      }
      return arith(node.op, evaluate(node.left, env, io), evaluate(node.right, env, io));
    }
    case "cmp": {
      let left = evaluate(node.items[0], env, io);
      for (let i = 0; i < node.ops.length; i += 1) {
        const right = evaluate(node.items[i + 1], env, io);
        if (!compare(node.ops[i], left, right)) return bool(false);
        left = right;
      }
      return bool(true);
    }
  }
}

/* ======================================================= step-by-step evaluation */

export type Seg = { text: string; tone?: "hl" | "fresh" };
export type ExprStep = { segs: Seg[]; note: string | null; value: PyValue | null; error: string | null };

/** Lower rank happens first: powers, then * / // %, then + -, then comparisons, then not, and, or. */
const RANK: Record<string, number> = { "**": 0, "u-": 0.5, "*": 1, "/": 1, "//": 1, "%": 1, "+": 2, "-": 2, cmp: 3, not: 4, and: 5, or: 6 };

const isLit = (node: Node): boolean => node.kind === "lit" || (node.kind === "paren" && isLit(node.inner));
const litOf = (node: Node): Extract<Node, { kind: "lit" }> => (node.kind === "paren" ? litOf(node.inner) : (node as Extract<Node, { kind: "lit" }>));

function rankOf(node: Node) {
  if (node.kind === "bin") return RANK[node.op];
  if (node.kind === "cmp") return RANK.cmp;
  if (node.kind === "unary") return node.op === "not" ? RANK.not : RANK["u-"];
  return 99;
}

function children(node: Node): Node[] {
  if (node.kind === "bin") return [node.left, node.right];
  if (node.kind === "cmp") return node.items;
  if (node.kind === "unary") return [node.arg];
  if (node.kind === "paren") return [node.inner];
  if (node.kind === "call") return node.args;
  return [];
}

function nextReady(root: Node): Node | null {
  let best: Node | null = null;
  const walk = (node: Node) => {
    if (node.kind === "bin" || node.kind === "cmp" || node.kind === "unary") {
      if (children(node).every(isLit)) {
        if (!best || rankOf(node) < rankOf(best)) best = node;
        return;
      }
    }
    children(node).forEach(walk);
  };
  walk(root);
  return best;
}

function render(node: Node, hl: number | null, fresh: number | null): Seg[] {
  if (node.id === hl) return [{ text: renderText(node), tone: "hl" }];
  switch (node.kind) {
    case "lit":
      return [{ text: node.text, tone: node.id === fresh ? "fresh" : undefined }];
    case "name":
      return [{ text: node.name }];
    case "paren":
      return isLit(node.inner) ? render(node.inner, hl, fresh) : [{ text: "(" }, ...render(node.inner, hl, fresh), { text: ")" }];
    case "unary":
      return [{ text: node.op === "not" ? "not " : "-" }, ...render(node.arg, hl, fresh)];
    case "bin":
      return [...render(node.left, hl, fresh), { text: ` ${node.op} ` }, ...render(node.right, hl, fresh)];
    case "cmp":
      return node.items.flatMap((item, index) => [...(index ? [{ text: ` ${node.ops[index - 1]} ` }] : []), ...render(item, hl, fresh)]);
    case "call":
      return [{ text: `${node.name}(` }, ...node.args.flatMap((arg, index) => [...(index ? [{ text: ", " }] : []), ...render(arg, hl, fresh)]), { text: ")" }];
  }
}

const renderText = (node: Node) => render(node, null, null).map((seg) => seg.text).join("");

function replace(node: Node, target: number, next: Node): Node {
  if (node.id === target) return next;
  switch (node.kind) {
    case "bin":
      return { ...node, left: replace(node.left, target, next), right: replace(node.right, target, next) };
    case "cmp":
      return { ...node, items: node.items.map((item) => replace(item, target, next)) };
    case "unary":
      return { ...node, arg: replace(node.arg, target, next) };
    case "paren":
      return { ...node, inner: replace(node.inner, target, next) };
    case "call":
      return { ...node, args: node.args.map((arg) => replace(arg, target, next)) };
    default:
      return node;
  }
}

/**
 * Every stage of an expression on its way to a single value. Stage 0 is the expression as written, with the first
 * part to work out highlighted. Each later stage shows the new value (marked "fresh") and highlights the next part.
 */
export function exprSteps(code: string): ExprStep[] {
  const steps: ExprStep[] = [];
  let root: Node;
  try {
    root = parseExpr(code);
  } catch (error) {
    return [{ segs: [{ text: code }], note: null, value: null, error: (error as Error).message }];
  }
  let fresh: number | null = null;
  let note: string | null = null;
  for (let guard = 0; guard < 40; guard += 1) {
    const ready = nextReady(root);
    if (!ready) {
      steps.push({ segs: render(root, null, fresh), note, value: isLit(root) ? litOf(root).value : null, error: null });
      return steps;
    }
    steps.push({ segs: render(root, ready.id, fresh), note, value: null, error: null });
    let value: PyValue;
    try {
      value = evaluate(ready, {}, { read: () => "", write: () => undefined });
    } catch (error) {
      steps.push({ segs: render(root, ready.id, null), note: null, value: null, error: (error as Error).message });
      return steps;
    }
    const lit: Node = { id: nextId++, kind: "lit", value, text: repr(value) };
    note = `${renderText(ready)} = ${repr(value)}`;
    fresh = lit.id;
    root = replace(root, ready.id, lit);
  }
  return steps;
}

/* ================================================================ programs */

type Stmt =
  | { line: number; kind: "expr"; expr: Node }
  | { line: number; kind: "assign"; name: string; expr: Node }
  | { line: number; kind: "if"; branches: { line: number; cond: Node | null; body: Stmt[] }[] };

type Row = { line: number; indent: number; code: string };

function parseProgram(source: string): Stmt[] {
  const rows: Row[] = [];
  source.split("\n").forEach((raw, index) => {
    const text = stripComment(raw).replace(/\t/g, "    ").replace(/\s+$/, "");
    if (!text.trim()) return;
    rows.push({ line: index + 1, indent: text.length - text.trimStart().length, code: text.trim() });
  });
  let pos = 0;

  function header(row: Row, word: "if" | "elif" | "else"): Node | null {
    if (!row.code.endsWith(":")) throw lineError(row.line, "SyntaxError: expected ':'");
    const inside = row.code.slice(word.length, -1).trim();
    if (word === "else") {
      if (inside) throw lineError(row.line, "SyntaxError: invalid syntax");
      return null;
    }
    if (!inside) throw lineError(row.line, "SyntaxError: invalid syntax");
    return wrap(row.line, () => parseExpr(inside));
  }

  function body(owner: Row, word: string, outer: number[]): Stmt[] {
    const next = rows[pos];
    if (!next || next.indent <= owner.indent) {
      throw lineError(next ? next.line : owner.line, `IndentationError: expected an indented block after '${word}' statement on line ${owner.line}`);
    }
    return block(next.indent, [...outer, owner.indent]);
  }

  function block(indent: number, outer: number[]): Stmt[] {
    const stmts: Stmt[] = [];
    while (pos < rows.length) {
      const row = rows[pos];
      if (row.indent < indent) {
        if (!outer.includes(row.indent)) throw lineError(row.line, "IndentationError: unindent does not match any outer indentation level");
        return stmts;
      }
      if (row.indent > indent) throw lineError(row.line, "IndentationError: unexpected indent");
      const word = /^(if|elif|else)\b/.exec(row.code)?.[1] as "if" | "elif" | "else" | undefined;
      if (word === "elif" || word === "else") throw lineError(row.line, "SyntaxError: invalid syntax");
      if (word === "if") {
        const branches: { line: number; cond: Node | null; body: Stmt[] }[] = [];
        let current: Row = row;
        let currentWord: "if" | "elif" | "else" = "if";
        for (;;) {
          const cond = header(current, currentWord);
          pos += 1;
          branches.push({ line: current.line, cond, body: body(current, currentWord, outer) });
          const after = rows[pos];
          const nextWord = after && after.indent === indent ? (/^(elif|else)\b/.exec(after.code)?.[1] as "elif" | "else" | undefined) : undefined;
          if (!nextWord || currentWord === "else") break;
          current = after;
          currentWord = nextWord;
        }
        stmts.push({ line: row.line, kind: "if", branches });
        continue;
      }
      pos += 1;
      const assign = /^([A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/.exec(row.code);
      if (assign) {
        const name = assign[1];
        if (name === "True" || name === "False" || name === "None") throw lineError(row.line, `SyntaxError: cannot assign to ${name}`);
        if (KEYWORDS.has(name)) throw lineError(row.line, "SyntaxError: invalid syntax");
        stmts.push({ line: row.line, kind: "assign", name, expr: wrap(row.line, () => parseExpr(assign[2])) });
      } else {
        stmts.push({ line: row.line, kind: "expr", expr: wrap(row.line, () => parseExpr(row.code)) });
      }
    }
    return stmts;
  }

  return block(0, []);
}

class LineError extends Error {
  constructor(
    public line: number,
    message: string,
  ) {
    super(message);
  }
}
const lineError = (line: number, message: string) => new LineError(line, message);
function wrap<T>(line: number, fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof PyError) throw lineError(line, error.message);
    throw error;
  }
}

export type ConsoleLine =
  | { kind: "out"; text: string }
  | { kind: "in"; text: string; index: number }
  | { kind: "err"; text: string; line: number };

export type Run = {
  lines: ConsoleLine[];
  env: Record<string, PyValue>;
  /** Paused at input(), waiting for the user. */
  waiting: boolean;
  errorLine: number | null;
  /** Every line that ran, in order (an if/elif line counts when its condition is checked). */
  trace: number[];
  /** The last result of each condition that was checked, by line. */
  conds: Record<number, boolean>;
  /** True when the whole program finished (not stopped early by `stopAfter`). */
  done: boolean;
};

/** Runs `source` with the typed `inputs`. `stopAfter` stops after that many traced steps (for Step buttons). */
export function runProgram(source: string, inputs: string[] = [], stopAfter = Infinity): Run {
  const lines: ConsoleLine[] = [];
  const env: Record<string, PyValue> = {};
  const trace: number[] = [];
  const conds: Record<number, boolean> = {};
  let used = 0;
  const io: Io = {
    read: () => {
      if (used >= inputs.length) throw new NeedInput();
      const text = inputs[used];
      lines.push({ kind: "in", text, index: used });
      used += 1;
      return text;
    },
    write: (text) => lines.push({ kind: "out", text }),
  };
  const result = (extra: Partial<Run>): Run => ({ lines, env, waiting: false, errorLine: null, trace, conds, done: false, ...extra });

  let program: Stmt[];
  try {
    program = parseProgram(source);
  } catch (error) {
    if (error instanceof LineError) {
      lines.push({ kind: "err", text: error.message, line: error.line });
      return result({ errorLine: error.line });
    }
    throw error;
  }

  const tick = (line: number) => {
    if (trace.length >= stopAfter) throw new StepLimit();
    trace.push(line);
  };
  const run = (stmts: Stmt[]) => {
    for (const stmt of stmts) {
      if (stmt.kind === "if") {
        for (const branch of stmt.branches) {
          tick(branch.line);
          const ok = branch.cond ? truthy(wrap(branch.line, () => evaluate(branch.cond!, env, io))) : true;
          if (branch.cond) conds[branch.line] = ok;
          if (ok) {
            run(branch.body);
            break;
          }
        }
        continue;
      }
      tick(stmt.line);
      const value = wrap(stmt.line, () => evaluate(stmt.expr, env, io));
      if (stmt.kind === "assign") env[stmt.name] = value;
    }
  };

  try {
    run(program);
  } catch (error) {
    if (error instanceof NeedInput) return result({ waiting: true });
    if (error instanceof StepLimit) return result({});
    if (error instanceof LineError) {
      lines.push({ kind: "err", text: error.message, line: error.line });
      return result({ errorLine: error.line });
    }
    throw error;
  }
  return result({ done: true });
}

/** The value (or error) of a single expression. */
export function evalExpr(code: string): { value: PyValue | null; error: string | null } {
  try {
    return { value: evaluate(parseExpr(code), {}, { read: () => "", write: () => undefined }), error: null };
  } catch (error) {
    return { value: null, error: (error as Error).message };
  }
}

export const outputs = (run: Run) => run.lines.filter((line): line is Extract<ConsoleLine, { kind: "out" }> => line.kind === "out").map((line) => line.text);

/* ================================================================ shared parts */

export function TypeBadge({ type }: { type: string }) {
  return <span className={`py-badge is-${type}`}>{type}</span>;
}

/** True in green, False in red. */
export function BoolChip({ value }: { value: boolean | null }) {
  if (value == null) return <span className="py-bool is-none">…</span>;
  return <span className={value ? "py-bool is-true" : "py-bool is-false"}>{value ? "True" : "False"}</span>;
}

export type ViewLine = { code: ReactNode; tone?: "hl" | "bad" | "run" | "ok" | "skip"; note?: ReactNode };

export function CodeView({ label, lines }: { label: string; lines: ViewLine[] }) {
  return (
    <figure className="code py-editor">
      <figcaption>{label}</figcaption>
      <pre className="py-view">
        <code>
          {lines.map((line, index) => (
            <span key={index} className={line.tone ? `py-row is-${line.tone}` : "py-row"}>
              <span className="py-ln" aria-hidden="true">
                {index + 1}
              </span>
              <span className="py-src">{typeof line.code === "string" ? highlightLine(line.code, `${index}-`) : line.code}</span>
              {line.note ? <span className="py-note">{line.note}</span> : null}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

/** Source lines as CodeView lines; `tones` marks lines by number (1-based). */
export const viewOf = (source: string, tones: Record<number, ViewLine["tone"]> = {}, notes: Record<number, ReactNode> = {}): ViewLine[] =>
  source.split("\n").map((code, index) => ({ code, tone: tones[index + 1], note: notes[index + 1] }));

/** Lines that never ran in a finished run are greyed out; the line that ran last is highlighted. */
export function traceTones(source: string, run: Run, full: Run, current = true): Record<number, ViewLine["tone"]> {
  const tones: Record<number, ViewLine["tone"]> = {};
  const ran = new Set(full.trace);
  source.split("\n").forEach((raw, index) => {
    const code = stripComment(raw).trim();
    if (code && !ran.has(index + 1)) tones[index + 1] = "skip";
  });
  if (full.errorLine) tones[full.errorLine] = "bad";
  const last = run.trace[run.trace.length - 1];
  if (current && last && !run.done) tones[last] = "run";
  return tones;
}

export function CodeEditor({ value, onChange, label = "main.py" }: { value: string; onChange: (value: string) => void; label?: string }) {
  const count = Math.max(1, value.split("\n").length);
  return (
    <figure className="code py-editor">
      <figcaption>{label} · edit me</figcaption>
      <div className="py-editor-body">
        <pre className="py-gutter" aria-hidden="true">
          {Array.from({ length: count }, (_, index) => index + 1).join("\n")}
        </pre>
        <div className="py-edit-wrap">
        <pre className="py-edit-hl" aria-hidden="true">
          {highlightPy(value)}
          {"\n"}
        </pre>
        <textarea
          value={value}
          rows={Math.max(3, count)}
          cols={Math.max(20, ...value.split("\n").map((line) => line.length + 2))}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={`${label}: Python code`}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            event.preventDefault();
            const box = event.currentTarget;
            const { selectionStart, selectionEnd } = box;
            onChange(`${value.slice(0, selectionStart)}    ${value.slice(selectionEnd)}`);
            requestAnimationFrame(() => box.setSelectionRange(selectionStart + 4, selectionStart + 4));
          }}
        />
        </div>
      </div>
    </figure>
  );
}

function InputBox({ value, pending, focus, onCommit }: { value: string; pending: boolean; focus: boolean; onCommit: (text: string) => void }) {
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (focus && pending) ref.current?.focus({ preventScroll: true });
  }, [focus, pending]);
  const dirty = pending || draft !== value;
  return (
    <label className={pending ? "py-in is-pending" : "py-in"}>
      <span className="py-in-label">User types:</span>
      <input
        ref={ref}
        value={draft}
        size={Math.max(5, draft.length + 1)}
        spellCheck={false}
        autoComplete="off"
        aria-label={pending ? "Type a value for input() and press Enter" : "Typed value. Change it and press Enter"}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (!pending && draft !== value) onCommit(draft);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onCommit(draft);
          }
        }}
      />
      <span className={dirty ? "py-in-hint is-on" : "py-in-hint"}>{dirty ? "press Enter ↵" : "↵"}</span>
    </label>
  );
}

/** The console. Each input() shows its typed value in a "User types:" box; a paused program shows an empty one. */
export function PyConsole({
  run,
  inputs,
  onInputs,
  label = "Output",
  empty = "Nothing printed yet.",
}: {
  run: Run;
  inputs?: string[];
  onInputs?: (inputs: string[]) => void;
  label?: string;
  empty?: string;
}) {
  const [focus, setFocus] = useState(false);
  const commit = (index: number, text: string) => {
    if (!inputs || !onInputs) return;
    const next = [...inputs];
    next[index] = text;
    onInputs(next);
    setFocus(true);
  };
  return (
    <figure className="code py-console" aria-live="polite">
      <figcaption>
        <span>{label}</span>
        {onInputs ? (
          <button
            type="button"
            className="py-cap-btn"
            onClick={() => {
              onInputs([]);
              setFocus(true);
            }}
          >
            ↻ Run again
          </button>
        ) : (
          <span className="py-console-dot" aria-hidden="true" />
        )}
      </figcaption>
      <pre>
        <code className="py-console-out">
          {run.lines.length === 0 && !run.waiting ? <span className="py-dim">{empty}</span> : null}
          {run.lines.map((line, index) =>
            line.kind === "in" ? (
              <span key={`in-${line.index}`} className="py-out">
                <InputBox value={line.text} pending={false} focus={false} onCommit={(text) => commit(line.index, text)} />
              </span>
            ) : line.kind === "err" ? (
              <span key={`${index}-${line.text}`} className="py-out is-error">
                <span className="py-err-where">Error on line {line.line}</span>
                {line.text}
              </span>
            ) : (
              <span key={`${index}-${line.text}`} className={line.text === "True" ? "py-out is-true" : line.text === "False" ? "py-out is-false" : "py-out"} style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
                {line.text || " "}
              </span>
            ),
          )}
          {run.waiting && inputs ? (
            <span className="py-out">
              <InputBox key={`pending-${inputs.length}`} value="" pending focus={focus} onCommit={(text) => commit(inputs.length, text)} />
            </span>
          ) : null}
        </code>
      </pre>
    </figure>
  );
}

/** An expression on its way to one value: the part being worked out is highlighted, the newest value pops in. */
export function ExprLine({ step, label }: { step: ExprStep; label?: string }) {
  return (
    <div className="py-expr-wrap">
      {label ? <span className="py-expr-label">{label}</span> : null}
      <p className={step.error ? "py-expr is-error" : "py-expr"}>
        {step.segs.map((seg, index) => (
          <span key={`${index}-${seg.text}-${seg.tone ?? ""}`} className={seg.tone ? `py-seg is-${seg.tone}` : "py-seg"}>
            {seg.text}
          </span>
        ))}
      </p>
      {step.error ? <p className="py-expr-note is-error">{step.error}</p> : step.note ? <p className="py-expr-note">{step.note}</p> : null}
    </div>
  );
}

/** A tiny step-through state: 0 … last. Starts at the end so the result shows on load. */
export function useSteps(count: number, startAtEnd = true) {
  const last = Math.max(0, count - 1);
  const [step, setStep] = useState(startAtEnd ? last : 0);
  const [stepped, setStepped] = useState(false);
  const at = Math.min(step, last);
  return {
    step: at,
    last,
    stepped,
    next: () => {
      setStepped(true);
      setStep((value) => (Math.min(value, last) >= last ? 0 : value + 1));
    },
    reset: () => setStep(0),
    end: () => setStep(last),
  };
}
