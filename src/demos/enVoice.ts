import type { CastId } from "./enCast";

/* ------------------------------------------------------------------------------------------------
 * Voices for the English scenes, using only the browser's built-in Web Speech API (speechSynthesis).
 * Each character gets their own pitch and rate and, where the device has several English voices, their
 * own voice (Indian English first). One line plays at a time; `speak` stops whatever was playing.
 * ---------------------------------------------------------------------------------------------- */

const PREF_KEY = "qr-en-sound";

export function canSpeak(): boolean {
  return typeof window !== "undefined" && !!window.speechSynthesis && typeof window.speechSynthesis.speak === "function" && typeof window.SpeechSynthesisUtterance === "function";
}

export function readSoundPref(): boolean {
  try {
    return window.localStorage.getItem(PREF_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeSoundPref(on: boolean) {
  try {
    window.localStorage.setItem(PREF_KEY, on ? "1" : "0");
  } catch {
    /* private mode or blocked storage: the choice just isn't remembered */
  }
}

/* ----------------------------------------------------------------- choosing voices */

type Profile = { pitch: number; rate: number; female?: boolean };
/** Ms. Rao calm and a little slower, Ravi and Arjun lower, Priya and Meera higher. */
const PROFILE: Record<CastId, Profile> = {
  rao: { pitch: 1.0, rate: 0.86, female: true },
  priya: { pitch: 1.25, rate: 1.0, female: true },
  meera: { pitch: 1.35, rate: 1.02, female: true },
  ravi: { pitch: 0.85, rate: 0.98, female: false },
  arjun: { pitch: 0.72, rate: 0.95, female: false },
  kiran: { pitch: 1.05, rate: 1.0 },
};
const ORDER: CastId[] = ["rao", "priya", "meera", "ravi", "arjun", "kiran"];
const FEMALE = /female|woman|heera|neerja|veena|kajal|aditi|raveena|swara|lekha|zira|susan|hazel|samantha|karen|moira|tessa|fiona|libby|sonia|jenny|aria|emma|serena|victoria/i;
const MALE = /\bmale\b|\bman\b|ravi|prabhat|hemant|rishi|david|mark|george|daniel|james|guy|ryan|thomas|oliver|alex|fred/i;

let voices: SpeechSynthesisVoice[] = [];
let picked: Partial<Record<CastId, SpeechSynthesisVoice>> = {};

function loadVoices() {
  if (!canSpeak()) return;
  const all = window.speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (all.length === voices.length) return;
  voices = all;
  picked = {};
  const indian = all.filter((v) => /^en[-_]IN$/i.test(v.lang));
  // Indian English when the device has it; otherwise any English voice (local ones first, they start faster).
  const pool = indian.length ? indian : [...all].sort((a, b) => Number(b.localService) - Number(a.localService));
  if (!pool.length) return;
  const women = pool.filter((v) => FEMALE.test(v.name));
  const men = pool.filter((v) => MALE.test(v.name) && !FEMALE.test(v.name));
  const used = new Map<SpeechSynthesisVoice, number>();
  ORDER.forEach((who) => {
    const want = PROFILE[who].female;
    const list = want === true && women.length ? women : want === false && men.length ? men : pool;
    // The least-used voice in the list, so characters sound different where possible.
    const v = [...list].sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0) || list.indexOf(a) - list.indexOf(b))[0];
    used.set(v, (used.get(v) ?? 0) + 1);
    picked[who] = v;
  });
}

if (canSpeak()) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

/* ----------------------------------------------------------------- what gets read */

/** Drop symbols and emoji, and say a few signs as words. */
export function speakable(text: string): string {
  return text
    .replace(/_{3,}(#\d+)?/g, " blank ")
    .replace(/\s*[→⟶]\s*/g, ", ")
    .replace(/(\w)\/(\w)/g, "$1 or $2")
    .replace(/×/g, " times ")
    .replace(/[✓✔✕✗✦▶⏭🔁🔊🔈🔇]/gu, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

type Chunk = { text: string; slow?: boolean };
/**
 * The line in pieces: sentences, with short “quoted” words (the key word being discussed) on their own
 * and read a little slower, so they come out clearly. `keys` are extra key words to say at the end.
 */
function chunks(text: string, keys: string[] = []): Chunk[] {
  const out: Chunk[] = [];
  const keyWords = keys.map((k) => speakable(k)).filter(Boolean);
  const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const keyRe = keyWords.length ? new RegExp(`(?<![\\w’'])(${keyWords.map(esc).join("|")})(?![\\w’'])`, "i") : null;
  const found = new Set<string>();
  /** A sentence, with any key word in it said on its own, slower. */
  const push = (t: string) => {
    if (!keyRe) {
      out.push({ text: t });
      return;
    }
    for (const [j, piece] of t.split(keyRe).entries()) {
      const p = piece.trim();
      if (!p || !/\w/.test(p)) continue;
      if (j % 2 === 1) found.add(p.toLowerCase());
      out.push(j % 2 === 1 ? { text: p, slow: true } : { text: p });
    }
  };
  const parts = speakable(text).split(/[“”"]/);
  parts.forEach((p, i) => {
    const s = p.trim();
    if (!s) return;
    const quoted = i % 2 === 1;
    if (quoted && s.split(/\s+/).length <= 4) {
      out.push({ text: s, slow: true });
      found.add(s.toLowerCase());
      return;
    }
    // Sentences (short utterances avoid browsers cutting long ones off), keeping "Ms. Rao" or "a.m." whole.
    const pieces: string[] = [];
    for (const sentence of s.split(/(?<=[.!?…])\s+(?=[A-Z])/)) {
      if (pieces.length && /\b(Ms|Mr|Mrs|Dr|St|No|e\.g|i\.e|a\.m|p\.m)\.$/i.test(pieces[pieces.length - 1])) pieces[pieces.length - 1] += ` ${sentence}`;
      else pieces.push(sentence);
    }
    for (const t of pieces.map((x) => x.trim())) if (/\w/.test(t)) push(t);
  });
  // A key word on the sentence card that the line never says is named at the end.
  for (const w of keyWords) if (!found.has(w.toLowerCase())) out.push({ text: "The word is:" }, { text: w, slow: true });
  return out;
}

/* ----------------------------------------------------------------- playing */

type Handle = { done: () => void; over: boolean; timer: number };
let current: Handle | null = null;

function finish(h: Handle) {
  if (h.over) return;
  h.over = true;
  window.clearTimeout(h.timer);
  if (current === h) current = null;
  h.done();
}

/** Stop the voice now. The line being read counts as finished. */
export function stopSpeech() {
  if (!canSpeak()) return;
  const h = current;
  window.speechSynthesis.cancel();
  if (h) finish(h);
}

/**
 * Read `text` in `who`'s voice, then call `onDone` (also when stopped, when the browser refuses to speak,
 * or if it never reports the end — a safety timer covers that).
 */
export function speak(who: CastId, text: string, onDone: () => void, keys: string[] = []) {
  stopSpeech();
  const list = chunks(text, keys);
  if (!canSpeak() || !list.length) {
    onDone();
    return;
  }
  loadVoices();
  const prof = PROFILE[who];
  const voice = picked[who];
  const h: Handle = { done: onDone, over: false, timer: 0 };
  current = h;
  const total = list.reduce((n, c) => n + c.text.length * (c.slow ? 1.3 : 1), 0);
  h.timer = window.setTimeout(() => finish(h), 2500 + (total * 85) / prof.rate);
  list.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c.text);
    u.lang = voice?.lang ?? "en-IN";
    if (voice) u.voice = voice;
    u.pitch = prof.pitch;
    u.rate = prof.rate * (c.slow ? 0.78 : 1);
    if (i === list.length - 1) u.onend = () => finish(h);
    u.onerror = () => finish(h);
    window.speechSynthesis.speak(u);
  });
}
