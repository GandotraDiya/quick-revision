/* ------------------------------------------------------------------------------------------------
 * A tiny model of Python values for the Python Programming (Malla Reddy) demos. It is not an
 * interpreter: each demo runs its own program in TypeScript, and uses these values so that what it
 * prints matches real Python exactly (quotes, commas, 500.0, (5,), set() and the order sets print in).
 * ---------------------------------------------------------------------------------------------- */

export type PyV =
  | { t: "int"; v: number }
  | { t: "float"; v: number }
  | { t: "str"; v: string }
  | { t: "bool"; v: boolean }
  | { t: "none" }
  | { t: "list"; v: PyV[]; id?: number }
  | { t: "tuple"; v: PyV[] }
  | { t: "set"; v: PyV[] }
  | { t: "dict"; v: [PyV, PyV][] }
  | { t: "type"; v: string }
  | { t: "func"; v: string }
  | { t: "module"; v: string };

type Raw = number | string | boolean | null | PyV;

const isPy = (x: unknown): x is PyV => typeof x === "object" && x !== null && "t" in x;

/** JS → Python: whole numbers are ints, other numbers floats, strings str, null None. */
export function py(x: Raw): PyV {
  if (isPy(x)) return x;
  if (x === null) return { t: "none" };
  if (typeof x === "boolean") return { t: "bool", v: x };
  if (typeof x === "number") return Number.isInteger(x) ? { t: "int", v: x } : { t: "float", v: x };
  return { t: "str", v: x };
}

export const int = (v: number): PyV => ({ t: "int", v });
export const flt = (v: number): PyV => ({ t: "float", v });
export const str = (v: string): PyV => ({ t: "str", v });
export const bool = (v: boolean): PyV => ({ t: "bool", v });
export const NONE: PyV = { t: "none" };
export const list = (...items: Raw[]): PyV => ({ t: "list", v: items.map(py) });
export const listOf = (items: Raw[], id?: number): PyV => ({ t: "list", v: items.map(py), id });
export const tuple = (...items: Raw[]): PyV => ({ t: "tuple", v: items.map(py) });
export const tupleOf = (items: Raw[]): PyV => ({ t: "tuple", v: items.map(py) });
export const dict = (pairs: [Raw, Raw][]): PyV => ({ t: "dict", v: pairs.map(([k, v]) => [py(k), py(v)]) });
export const typeOf = (name: string): PyV => ({ t: "type", v: name });
export const func = (name: string): PyV => ({ t: "func", v: name });
export const pyModule = (name: string): PyV => ({ t: "module", v: name });

export function floatRepr(v: number): string {
  if (!Number.isFinite(v)) return v > 0 ? "inf" : v < 0 ? "-inf" : "nan";
  if (Number.isInteger(v) && Math.abs(v) < 1e16) return v.toFixed(1);
  return String(v);
}

function quote(s: string): string {
  if (s.includes("'") && !s.includes('"')) return `"${s}"`;
  return `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

/** repr(): how a value looks inside a list, or in the memory panel. */
export function repr(x: PyV): string {
  switch (x.t) {
    case "int":
      return String(x.v);
    case "float":
      return floatRepr(x.v);
    case "str":
      return quote(x.v);
    case "bool":
      return x.v ? "True" : "False";
    case "none":
      return "None";
    case "list":
      return `[${x.v.map(repr).join(", ")}]`;
    case "tuple":
      return x.v.length === 1 ? `(${repr(x.v[0])},)` : `(${x.v.map(repr).join(", ")})`;
    case "set":
      return x.v.length ? `{${x.v.map(repr).join(", ")}}` : "set()";
    case "dict":
      return `{${x.v.map(([k, v]) => `${repr(k)}: ${repr(v)}`).join(", ")}}`;
    case "type":
      return `<class '${x.v}'>`;
    case "func":
      return `<function ${x.v}>`;
    case "module":
      return `<module '${x.v}' (built-in)>`;
  }
}

/** str(): what print() shows. Only a top-level string loses its quotes. */
export const pstr = (x: PyV): string => (x.t === "str" ? x.v : repr(x));

/** print(*args, sep=" ", end="\n") as text. */
export function printText(args: Raw[], sep = " ", end = "\n"): string {
  return args.map((a) => pstr(py(a))).join(sep) + end;
}

export function eq(a: PyV, b: PyV): boolean {
  if ((a.t === "int" || a.t === "float") && (b.t === "int" || b.t === "float")) return a.v === b.v;
  if (a.t !== b.t) return false;
  return repr(a) === repr(b);
}

/* ------------------------------------------------------------------------------------------------
 * Sets in CPython's order. CPython stores a set of small ints in a hash table whose slot is
 * value & mask, grows it when it is 3/5 full, and prints the slots in order. That is why
 * B − A prints {8, 7}: the result table has 8 slots, so 8 lands in slot 0 and 7 in slot 7.
 * Strings hash randomly in real Python, so their order is not fixed: these keep the order added.
 * ---------------------------------------------------------------------------------------------- */

const DUMMY = Symbol("dummy");
type Slot = PyV | null | typeof DUMMY;

function hashOf(x: PyV): number | null {
  if (x.t === "int") return x.v === -1 ? -2 : x.v;
  if (x.t === "bool") return x.v ? 1 : 0;
  return null;
}

export class PySet {
  private slots: Slot[] = new Array(8).fill(null);
  private mask = 7;
  private fill = 0;
  used = 0;
  /** Non-int items (strings): kept in the order they were added. */
  private others: PyV[] = [];

  static of(items: Raw[]): PySet {
    const s = new PySet();
    items.forEach((item) => s.add(py(item)));
    return s;
  }

  private resize(minused: number) {
    let size = 8;
    while (size <= minused) size <<= 1;
    const old = this.slots.filter((slot): slot is PyV => slot !== null && slot !== DUMMY);
    this.slots = new Array(size).fill(null);
    this.mask = size - 1;
    this.fill = 0;
    this.used = 0;
    old.forEach((item) => this.insert(item));
  }

  private probe(h: number, visit: (i: number) => boolean) {
    let i = h & this.mask;
    let perturb = h >>> 0;
    for (let guard = 0; guard < 10000; guard++) {
      // CPython looks at up to 9 neighbours only when they all fit in the table, else just slot i.
      const probes = i + 9 <= this.mask ? 9 : 0;
      for (let j = 0; j <= probes; j++) if (visit(i + j)) return;
      perturb = Math.floor(perturb / 32);
      i = (i * 5 + 1 + perturb) & this.mask;
    }
  }

  private insert(x: PyV): boolean {
    const h = hashOf(x)!;
    let free = -1;
    let found = false;
    let target = -1;
    this.probe(h, (i) => {
      const slot = this.slots[i];
      if (slot === null) {
        target = free >= 0 ? free : i;
        return true;
      }
      if (slot === DUMMY) {
        if (free < 0) free = i;
        return false;
      }
      if (eq(slot, x)) {
        found = true;
        return true;
      }
      return false;
    });
    if (found) return false;
    const fresh = this.slots[target] === null;
    if (fresh) this.fill++;
    this.slots[target] = x;
    this.used++;
    this.grew = fresh;
    return true;
  }

  /** True when the last insert used an empty slot (not a deleted one): only then can the table grow. */
  private grew = false;

  has(x: PyV): boolean {
    if (hashOf(x) === null) return this.others.some((o) => eq(o, x));
    let hit = false;
    this.probe(hashOf(x)!, (i) => {
      const slot = this.slots[i];
      if (slot === null) return true;
      if (slot !== DUMMY && eq(slot, x)) {
        hit = true;
        return true;
      }
      return false;
    });
    return hit;
  }

  /** set.add: returns false when the item was already there. */
  add(x: PyV): boolean {
    if (hashOf(x) === null) {
      if (this.others.some((o) => eq(o, x))) return false;
      this.others.push(x);
      this.used++;
      return true;
    }
    const added = this.insert(x);
    if (added && this.grew && this.fill * 5 >= this.mask * 3) this.resize(this.used > 50000 ? this.used * 2 : this.used * 4);
    return added;
  }

  /** set.discard: returns false when the item was not there. */
  discard(x: PyV): boolean {
    if (hashOf(x) === null) {
      const at = this.others.findIndex((o) => eq(o, x));
      if (at < 0) return false;
      this.others.splice(at, 1);
      this.used--;
      return true;
    }
    let at = -1;
    this.probe(hashOf(x)!, (i) => {
      const slot = this.slots[i];
      if (slot === null) return true;
      if (slot !== DUMMY && eq(slot, x)) {
        at = i;
        return true;
      }
      return false;
    });
    if (at < 0) return false;
    this.slots[at] = DUMMY;
    this.used--;
    return true;
  }

  items(): PyV[] {
    return [...this.slots.filter((slot): slot is PyV => slot !== null && slot !== DUMMY), ...this.others];
  }

  get size() {
    return this.used;
  }

  /** set_merge: what copy() and | do with another set. */
  private merge(other: PySet) {
    if ((this.fill + other.used) * 5 >= this.mask * 3) this.resize((this.used + other.used) * 2);
    other.items().forEach((item) => this.add(item));
  }

  copy(): PySet {
    const s = new PySet();
    s.merge(this);
    return s;
  }

  union(other: PySet): PySet {
    const s = this.copy();
    s.merge(other);
    return s;
  }

  intersection(other: PySet): PySet {
    let big: PySet = this;
    let small: PySet = other;
    if (other.size > this.size) {
      big = other;
      small = this;
    }
    const s = new PySet();
    small.items().forEach((item) => {
      if (big.has(item)) s.add(item);
    });
    return s;
  }

  difference(other: PySet): PySet {
    if (this.size >> 2 > other.size) {
      const s = this.copy();
      other.items().forEach((item) => s.discard(item));
      return s;
    }
    const s = new PySet();
    this.items().forEach((item) => {
      if (!other.has(item)) s.add(item);
    });
    return s;
  }

  symmetricDifference(other: PySet): PySet {
    const s = other.copy();
    this.items().forEach((item) => {
      if (!s.discard(item)) s.add(item);
    });
    return s;
  }

  value(): PyV {
    return { t: "set", v: this.items() };
  }
}
